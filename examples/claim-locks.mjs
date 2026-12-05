// Find every Likememe lock a wallet owns and claim what has unlocked.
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
  ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID, getAssociatedTokenAddressSync,
} from '@solana/spl-token';

const PROGRAM_ID = new PublicKey('Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like');
// sha256("global:claim_unlocked")[0..8]
const CLAIM_UNLOCKED = Buffer.from([70, 139, 1, 246, 166, 193, 64, 143]);
const TOKEN_LOCK_SIZE = 225;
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

async function buildTx(lock) {
  const { blockhash } = await connection.getLatestBlockhash('confirmed');
  const message = new TransactionMessage({
    payerKey: owner,
    recentBlockhash: blockhash,
    instructions: [
      ComputeBudgetProgram.setComputeUnitLimit({ units: 400_000 }),
      ComputeBudgetProgram.setComputeUnitPrice({ microLamports: priority }),
      claimInstruction(lock),
    ],
  }).compileToV0Message();
  return new VersionedTransaction(message);
}

const tokens = (raw) => (Number(raw) / 10 ** DECIMALS).toLocaleString('en-US', { maximumFractionDigits: DECIMALS });
const date = (ts) => new Date(Number(ts) * 1000).toISOString().replace('.000Z', 'Z');

// ---- main -------------------------------------------------------------------
const filters = [{ dataSize: TOKEN_LOCK_SIZE }, { memcmp: { offset: 8, bytes: owner.toBase58() } }];
if (onlyMint) filters.push({ memcmp: { offset: 40, bytes: onlyMint.toBase58() } });
const accounts = await connection.getProgramAccounts(PROGRAM_ID, { filters });
const now = BigInt(Math.floor(Date.now() / 1000));
const locks = accounts.map(({ pubkey, account }) => decodeLock(pubkey.toBase58(), account.data));

console.log(`${locks.length} open lock(s) for ${owner.toBase58()}`);
let claimed = 0;
for (const lock of locks) {
  const { amount, opensAt } = claimableNow(lock, now);
  console.log(`\nmint ${lock.mint.toBase58()}  lock #${lock.lockIndex}  (${lock.address})`);
  console.log(`  locked ${tokens(lock.totalLocked)}, claimed ${tokens(lock.totalClaimed)}, claimable now ${tokens(amount)}`);
  if (opensAt) console.log(`  next unlock ${date(opensAt)}`);

  if (flag('simulate') || (signer && amount > 0n)) {
    const tx = await buildTx(lock);
    if (!signer || flag('simulate')) {
      const sim = await connection.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true });
      console.log(`  simulation: ${sim.value.err ? JSON.stringify(sim.value.err) : 'ok'}`);
      for (const line of (sim.value.logs ?? []).filter((l) => l.includes('Error') || l.includes('claim'))) console.log(`    ${line}`);
      continue;
    }
    tx.sign([signer]);
    const signature = await connection.sendTransaction(tx, { maxRetries: 5 });
    const { value } = await connection.confirmTransaction(signature, 'confirmed');
    if (value.err) throw new Error(`claim failed: ${JSON.stringify(value.err)} (${signature})`);
    console.log(`  claimed ${tokens(amount)} — https://solscan.io/tx/${signature}`);
    claimed++;
  }
}
if (signer) console.log(`\n${claimed} claim(s) sent.`);
