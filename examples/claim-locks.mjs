// Find every Likememe lock a wallet owns and claim what has unlocked.
//
// Two kinds of locks: since 17 Dec 2026 each buy locks its 90% in a Jupiter Lock escrow
// of the buyer (claimed from Jupiter Lock); earlier buys made a TokenLock of the
// Likememe program (claimed with claim_unlocked). This script handles both, and any
// other Jupiter Lock escrow the wallet receives.
//
// For buyers who did not use the website: trading bots, scripts, other apps.
// The website does the same thing at https://likememe.fun/claim.
//
//   npm install
//   node claim-locks.mjs --owner <WALLET_ADDRESS>              list the locks, claim nothing
//   node claim-locks.mjs --owner <WALLET_ADDRESS> --simulate   also simulate each claim
//   node claim-locks.mjs --keypair ./id.json                   claim everything unlocked
//   node claim-locks.mjs --keypair ./id.json --mint <MINT>     only one coin
//
// Options: --rpc <url> (default https://api.mainnet-beta.solana.com),
//          --priority <micro-lamports per CU> (default 100000).
// The keypair file is the usual Solana CLI JSON array. It never leaves your machine.

import fs from 'node:fs';
import {
  ComputeBudgetProgram, Connection, Keypair, PublicKey, SystemProgram,
  TransactionInstruction, TransactionMessage, VersionedTransaction,
} from '@solana/web3.js';
import {
  ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountIdempotentInstruction, getAssociatedTokenAddressSync,
} from '@solana/spl-token';

const PROGRAM_ID = new PublicKey('Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like');
// sha256("global:claim_unlocked")[0..8]
const CLAIM_UNLOCKED = Buffer.from([70, 139, 1, 246, 166, 193, 64, 143]);
const TOKEN_LOCK_SIZE = 225;

// Jupiter Lock (its IDL v0.4.0): claim_v2, close_vesting_escrow, the VestingEscrow account.
const JUP_LOCK = new PublicKey('LocpQgucEQHbqNABEYvBvwoxCPsSbG91A1QaQhQQqjn');
const MEMO = new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');
const CLAIM_V2 = Buffer.from([229, 87, 46, 162, 21, 157, 231, 114]);
const CLOSE_ESCROW = Buffer.from([221, 185, 95, 135, 136, 67, 252, 87]);
const ESCROW_SIZE = 296;
const TRANCHES = 7;
const DECIMALS = 6;

// ---- arguments --------------------------------------------------------------
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const flag = (name) => args.includes(`--${name}`);

const rpc = opt('rpc') ?? 'https://api.mainnet-beta.solana.com';
const priority = Number(opt('priority') ?? 100_000);
const keypairPath = opt('keypair');
const signer = keypairPath
  ? Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(keypairPath, 'utf8'))))
  : null;
const owner = signer ? signer.publicKey : opt('owner') ? new PublicKey(opt('owner')) : null;
const onlyMint = opt('mint') ? new PublicKey(opt('mint')) : null;
if (!owner) {
  console.error('Give --keypair <file> to claim, or --owner <address> to look only.');
  process.exit(1);
}
const connection = new Connection(rpc, 'confirmed');

// ---- the TokenLock account (225 bytes) --------------------------------------
// 8 discriminator | 32 owner | 32 mint | 8 lock_index | 8 total_locked
// | 8 total_claimed | 8 purchase_timestamp | 7×8 unlock_schedule
// | 7×1 claimed_per_tranche | 1 bump | 32 curve_creator | 8 curve_token_index
// | 1 curve_bump | 8 lock_duration_seconds | 8 tranche_interval_seconds
function decodeLock(address, data) {
  const u64 = (o) => data.readBigUInt64LE(o);
  const i64 = (o) => data.readBigInt64LE(o);
  return {
    address,
    owner: new PublicKey(data.subarray(8, 40)),
    mint: new PublicKey(data.subarray(40, 72)),
    lockIndex: u64(72),
    totalLocked: u64(80),
    totalClaimed: u64(88),
    purchaseTs: i64(96),
    schedule: Array.from({ length: TRANCHES }, (_, i) => u64(104 + i * 8)),
    claimed: Array.from({ length: TRANCHES }, (_, i) => data[160 + i] !== 0),
    curveCreator: new PublicKey(data.subarray(168, 200)),
    curveTokenIndex: u64(200),
    lockSeconds: i64(209),
    trancheSeconds: i64(217),
  };
}

// The same rule as claim_unlocked: nothing before lock_duration has passed;
// then tranche i (0-based) opens at purchase + lock_duration + i × tranche_interval.
function claimableNow(lock, now) {
  const elapsed = now - lock.purchaseTs;
  if (elapsed < lock.lockSeconds) return { amount: 0n, opensAt: lock.purchaseTs + lock.lockSeconds };
  const open = Number((elapsed - lock.lockSeconds) / lock.trancheSeconds) + 1;
  let amount = 0n;
  for (let i = 0; i < Math.min(open, TRANCHES); i++) if (!lock.claimed[i]) amount += lock.schedule[i];
  const next = open < TRANCHES ? lock.purchaseTs + lock.lockSeconds + BigInt(open) * lock.trancheSeconds : null;
  return { amount, opensAt: next };
}

const pda = (seeds) => PublicKey.findProgramAddressSync(seeds, PROGRAM_ID)[0];
const u64le = (v) => {
  const b = Buffer.alloc(8);
  b.writeBigUInt64LE(BigInt(v));
  return b;
};

function claimInstruction(lock) {
  const bondingCurve = pda([Buffer.from('curve'), lock.curveCreator.toBuffer(), u64le(lock.curveTokenIndex)]);
  const tradingVault = getAssociatedTokenAddressSync(lock.mint, bondingCurve, true, TOKEN_2022_PROGRAM_ID);
  const ownerTokenAccount = getAssociatedTokenAddressSync(lock.mint, owner, false, TOKEN_2022_PROGRAM_ID);
  const data = Buffer.concat([
    CLAIM_UNLOCKED,
    lock.curveCreator.toBuffer(),
    u64le(lock.curveTokenIndex),
    u64le(lock.lockIndex),
  ]);
  const keys = [
    { pubkey: owner, isSigner: true, isWritable: true },
    { pubkey: lock.mint, isSigner: false, isWritable: false },
    { pubkey: bondingCurve, isSigner: false, isWritable: false },
    { pubkey: tradingVault, isSigner: false, isWritable: true },
    { pubkey: ownerTokenAccount, isSigner: false, isWritable: true }, // created if missing
    { pubkey: new PublicKey(lock.address), isSigner: false, isWritable: true },
    { pubkey: pda([Buffer.from('lock_counter'), bondingCurve.toBuffer(), owner.toBuffer()]), isSigner: false, isWritable: true },
    { pubkey: pda([Buffer.from('global_locks'), bondingCurve.toBuffer()]), isSigner: false, isWritable: true },
    { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    // remaining account, required: the platform params PDA
    { pubkey: pda([Buffer.from('params')]), isSigner: false, isWritable: false },
  ];
  return new TransactionInstruction({ programId: PROGRAM_ID, keys, data });
}

// ---- Jupiter Lock escrows ------------------------------------------------------
const jupPda = (seeds) => PublicKey.findProgramAddressSync(seeds, JUP_LOCK)[0];

function decodeEscrow(address, data) {
  const d = Buffer.from(data);
  const key = (o) => new PublicKey(d.subarray(o, o + 32));
  return {
    address: new PublicKey(address), recipient: key(8), mint: key(40), creator: key(72),
    tokenProgram: d[139] === 1 ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID,
    cliffTime: d.readBigUInt64LE(144), frequency: d.readBigUInt64LE(152),
    cliffUnlock: d.readBigUInt64LE(160), perPeriod: d.readBigUInt64LE(168),
    periods: d.readBigUInt64LE(176), totalClaimed: d.readBigUInt64LE(184),
  };
}

// Nothing before cliff_time, then the cliff share and one share per period.
function escrowClaimable(e, now) {
  const total = e.cliffUnlock + e.perPeriod * e.periods;
  if (now < e.cliffTime) return { amount: 0n, total, last: false, opensAt: e.cliffTime };
  const passed = e.frequency > 0n ? (now - e.cliffTime) / e.frequency : e.periods;
  const done = passed >= e.periods ? e.periods : passed;
  const unlocked = e.cliffUnlock + e.perPeriod * done;
  return {
    amount: unlocked - e.totalClaimed, total, last: unlocked === total,
    opensAt: done < e.periods ? e.cliffTime + (done + 1n) * e.frequency : null,
  };
}

// claim_v2 everything unlocked to the recipient; on the last claim, the creator (the
// buyer, for a Likememe buy) also closes the escrow and gets its rent back.
function escrowInstructions(e, close) {
  const escrowToken = getAssociatedTokenAddressSync(e.mint, e.address, true, e.tokenProgram);
  const ownerToken = getAssociatedTokenAddressSync(e.mint, owner, true, e.tokenProgram);
  const eventAuthority = jupPda([Buffer.from('__event_authority')]);
  const ixs = [
    createAssociatedTokenAccountIdempotentInstruction(owner, ownerToken, owner, e.mint, e.tokenProgram),
    new TransactionInstruction({
      programId: JUP_LOCK,
      data: Buffer.concat([CLAIM_V2, u64le(0xffff_ffff_ffff_ffffn), Buffer.from([0])]),
      keys: [
        { pubkey: e.address, isSigner: false, isWritable: true },
        { pubkey: e.mint, isSigner: false, isWritable: false },
        { pubkey: escrowToken, isSigner: false, isWritable: true },
        { pubkey: owner, isSigner: true, isWritable: true },
        { pubkey: ownerToken, isSigner: false, isWritable: true },
        { pubkey: MEMO, isSigner: false, isWritable: false },
        { pubkey: e.tokenProgram, isSigner: false, isWritable: false },
        { pubkey: eventAuthority, isSigner: false, isWritable: false },
        { pubkey: JUP_LOCK, isSigner: false, isWritable: false },
      ],
    }),
  ];
  if (close) {
    ixs.push(new TransactionInstruction({
      programId: JUP_LOCK,
      data: Buffer.concat([CLOSE_ESCROW, Buffer.from([0])]),
      keys: [
        { pubkey: e.address, isSigner: false, isWritable: true },
        { pubkey: jupPda([Buffer.from('escrow_metadata'), e.address.toBuffer()]), isSigner: false, isWritable: true },
        { pubkey: e.mint, isSigner: false, isWritable: true },
        { pubkey: escrowToken, isSigner: false, isWritable: true },
        { pubkey: ownerToken, isSigner: false, isWritable: true },
        { pubkey: owner, isSigner: true, isWritable: true },
        { pubkey: e.tokenProgram, isSigner: false, isWritable: false },
        { pubkey: MEMO, isSigner: false, isWritable: false },
        { pubkey: eventAuthority, isSigner: false, isWritable: false },
        { pubkey: JUP_LOCK, isSigner: false, isWritable: false },
      ],
    }));
  }
  return ixs;
}

async function buildTx(instructions) {
  const { blockhash } = await connection.getLatestBlockhash('confirmed');
  const message = new TransactionMessage({
    payerKey: owner,
    recentBlockhash: blockhash,
    instructions: [
      ComputeBudgetProgram.setComputeUnitLimit({ units: 400_000 }),
      ComputeBudgetProgram.setComputeUnitPrice({ microLamports: priority }),
      ...instructions,
    ],
  }).compileToV0Message();
  return new VersionedTransaction(message);
}

// Simulates (looking only) or sends one claim; true when it was sent.
async function claim(instructions, amount) {
  const tx = await buildTx(instructions);
  if (!signer || flag('simulate')) {
    const sim = await connection.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true });
    console.log(`  simulation: ${sim.value.err ? JSON.stringify(sim.value.err) : 'ok'}`);
    for (const line of (sim.value.logs ?? []).filter((l) => l.includes('Error') || l.includes('laim'))) console.log(`    ${line}`);
    return false;
  }
  tx.sign([signer]);
  const signature = await connection.sendTransaction(tx, { maxRetries: 5 });
  const { value } = await connection.confirmTransaction(signature, 'confirmed');
  if (value.err) throw new Error(`claim failed: ${JSON.stringify(value.err)} (${signature})`);
  console.log(`  claimed ${tokens(amount)} — https://solscan.io/tx/${signature}`);
  return true;
}

const tokens = (raw) => (Number(raw) / 10 ** DECIMALS).toLocaleString('en-US', { maximumFractionDigits: DECIMALS });
const date = (ts) => new Date(Number(ts) * 1000).toISOString().replace('.000Z', 'Z');

// ---- main -------------------------------------------------------------------
const filters = [{ dataSize: TOKEN_LOCK_SIZE }, { memcmp: { offset: 8, bytes: owner.toBase58() } }];
if (onlyMint) filters.push({ memcmp: { offset: 40, bytes: onlyMint.toBase58() } });
const accounts = await connection.getProgramAccounts(PROGRAM_ID, { filters });
const now = BigInt(Math.floor(Date.now() / 1000));
const locks = accounts.map(({ pubkey, account }) => decodeLock(pubkey.toBase58(), account.data));

let claimed = 0;

// Jupiter Lock escrows whose recipient is this wallet.
const escrowFilters = [{ dataSize: ESCROW_SIZE }, { memcmp: { offset: 8, bytes: owner.toBase58() } }];
if (onlyMint) escrowFilters.push({ memcmp: { offset: 40, bytes: onlyMint.toBase58() } });
const escrows = (await connection.getProgramAccounts(JUP_LOCK, { filters: escrowFilters }))
  .map(({ pubkey, account }) => decodeEscrow(pubkey.toBase58(), account.data));
console.log(`${escrows.length} Jupiter Lock escrow(s) for ${owner.toBase58()}`);
for (const e of escrows) {
  const { amount, total, last, opensAt } = escrowClaimable(e, now);
  console.log(`\nmint ${e.mint.toBase58()}  escrow ${e.address.toBase58()}`);
  console.log(`  locked ${tokens(total)}, claimed ${tokens(e.totalClaimed)}, claimable now ${tokens(amount)}`);
  if (opensAt) console.log(`  next unlock ${date(opensAt)}`);
  if (flag('simulate') || (signer && amount > 0n)) {
    if (await claim(escrowInstructions(e, last && e.creator.equals(owner)), amount)) claimed++;
  }
}

console.log(`\n${locks.length} open TokenLock(s) (buys before 17 Dec 2026) for ${owner.toBase58()}`);
for (const lock of locks) {
  const { amount, opensAt } = claimableNow(lock, now);
  console.log(`\nmint ${lock.mint.toBase58()}  lock #${lock.lockIndex}  (${lock.address})`);
  console.log(`  locked ${tokens(lock.totalLocked)}, claimed ${tokens(lock.totalClaimed)}, claimable now ${tokens(amount)}`);
  if (opensAt) console.log(`  next unlock ${date(opensAt)}`);

  if (flag('simulate') || (signer && amount > 0n)) {
    if (await claim([claimInstruction(lock)], amount)) claimed++;
  }
}
if (signer) console.log(`\n${claimed} claim(s) sent.`);
