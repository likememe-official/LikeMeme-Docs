// Quote, buy and sell a Likememe coin on its bonding curve.
//
//   npm install
//   node trade.mjs quote <MINT>                                  price, market cap, progress
//   node trade.mjs quote <MINT> --buy 0.5                        what 0.5 SOL buys
//   node trade.mjs quote <MINT> --sell 1000000                   what 1,000,000 tokens pay
//   node trade.mjs buy  <MINT> 0.5 --owner <WALLET>              simulate a buy, send nothing
//   node trade.mjs sell <MINT> all --owner <WALLET>              simulate selling every free token
//   node trade.mjs buy  <MINT> 0.5 --keypair ./id.json           buy for real
//   node trade.mjs sell <MINT> 1000000 --keypair ./id.json       sell for real
//
// Options: --slippage <percent> (default 5), --rpc <url> (default https://api.mainnet-beta.solana.com),
//          --priority <micro-lamports per CU> (default 100000).
// Amounts: SOL for a buy (fee included, at most 1), whole tokens or "all" for a sell.
// The keypair file is the usual Solana CLI JSON array. It never leaves your machine.
// Only bonding-curve coins trade here; a graduated coin trades on Raydium (see docs/GRADUATION.md).

import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import {
  ComputeBudgetProgram, Connection, Keypair, PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY,
  TransactionInstruction, TransactionMessage, VersionedTransaction,
} from '@solana/web3.js';
import {
  ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID, getAssociatedTokenAddressSync,
} from '@solana/spl-token';

const PROGRAM_ID = new PublicKey('Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like');
const BUY = Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);   // sha256("global:buy")[0..8]
const SELL = Buffer.from([51, 230, 133, 164, 1, 127, 131, 173]); // sha256("global:sell")[0..8]
const FEE_BPS = 150n;
const MAX_BUY = 1_000_000_000n;           // 1 SOL per buy, fee included
const GRADUATION = 85_000_000_000n;       // the value in the ["params"] account
// Every buy locks 90% in a Jupiter Lock escrow of the buyer (since 17 Dec 2026).
const JUP_LOCK = new PublicKey('LocpQgucEQHbqNABEYvBvwoxCPsSbG91A1QaQhQQqjn');
const DECIMALS = 6;

// ---- arguments --------------------------------------------------------------
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const [action, mintArg, amountArg] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!['quote', 'buy', 'sell'].includes(action) || !mintArg) {
  console.error('Usage: node trade.mjs quote|buy|sell <MINT> [amount] [--owner <WALLET> | --keypair <file>]');
  process.exit(1);
}
const rpc = opt('rpc') ?? 'https://api.mainnet-beta.solana.com';
const priority = Number(opt('priority') ?? 100_000);
const slippageBps = BigInt(Math.round(Number(opt('slippage') ?? 5) * 100));
const signer = opt('keypair')
  ? Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(opt('keypair'), 'utf8'))))
  : null;
const user = signer ? signer.publicKey : opt('owner') ? new PublicKey(opt('owner')) : null;
const mint = new PublicKey(mintArg);
const connection = new Connection(rpc, 'confirmed');

const pda = (seeds) => PublicKey.findProgramAddressSync(seeds, PROGRAM_ID)[0];
const u64le = (v) => {
  const b = Buffer.alloc(8);
  b.writeBigUInt64LE(BigInt(v));
  return b;
};
const sol = (lamports) => (Number(lamports) / 1e9).toLocaleString('en-US', { maximumFractionDigits: 9 });
const tokens = (raw) => (Number(raw) / 10 ** DECIMALS).toLocaleString('en-US', { maximumFractionDigits: DECIMALS });

// ---- from the mint to its bonding curve --------------------------------------
// A Token-2022 mint keeps its extensions after byte 165 (account type) as TLV
// entries: u16 type, u16 length, data. MetadataPointer (type 18) holds
// [authority 32][metadata address 32], and its authority is the bonding curve.
function curveFromMint(data) {
  let at = 166;
  while (at + 4 <= data.length) {
    const type = data.readUInt16LE(at);
    const len = data.readUInt16LE(at + 2);
    if (type === 18) return new PublicKey(data.subarray(at + 4, at + 36));
    if (type === 0) break;
    at += 4 + len;
  }
  return null;
}

// BondingCurve: 8 disc | 32 mint | 32 creator | 8 token_index | name | symbol | uri
// (each u32 length + UTF-8) | 5 × u64 reserves and supply | complete | migrated | ...
function decodeCurve(data) {
  let at = 80;
  const str = () => {
    const len = data.readUInt32LE(at);
    const s = data.subarray(at + 4, at + 4 + len).toString('utf8');
    at += 4 + len;
    return s;
  };
  const curve = {
    mint: new PublicKey(data.subarray(8, 40)),
    creator: new PublicKey(data.subarray(40, 72)),
    tokenIndex: data.readBigUInt64LE(72),
    name: str(),
    symbol: str(),
    uri: str(),
  };
  const u64 = () => {
    const v = data.readBigUInt64LE(at);
    at += 8;
    return v;
  };
  curve.virtualTokens = u64();
  curve.virtualSol = u64();
  curve.realTokens = u64();
  curve.realSol = u64();
  curve.totalSupply = u64();
  curve.complete = data[at] !== 0;
  curve.migrated = data[at + 1] !== 0;
  return curve;
}

// ---- the program's math (see docs/BONDING_CURVE.md) --------------------------
function quoteBuy(c, solAmount) {
  let fee = (solAmount * FEE_BPS) / 10_000n;
  let toCurve = solAmount - fee;
  let out = c.virtualTokens - (c.virtualSol * c.virtualTokens) / (c.virtualSol + toCurve);
  if (out > c.realTokens) {
    // last buy before graduation: only what is left, charged only for that
    out = c.realTokens;
    const k = c.virtualSol * c.virtualTokens;
    const left = c.virtualTokens - out;
    let needed = (k + left - 1n) / left - c.virtualSol;
    if (needed > toCurve) needed = toCurve;
    let gross = (needed * 10_000n) / (10_000n - FEE_BPS);
    if (gross > solAmount) gross = solAmount;
    fee = (gross * FEE_BPS) / 10_000n;
    toCurve = gross - fee;
  }
  return { tokensOut: out, fee, charged: toCurve + fee, immediate: (out * 10n) / 100n };
}

function quoteSell(c, tokenAmount) {
  const solOut = c.virtualSol - (c.virtualSol * c.virtualTokens) / (c.virtualTokens + tokenAmount);
  const fee = (solOut * FEE_BPS) / 10_000n;
  return { solOut, fee, toSeller: solOut - fee };
}

// ---- instructions ------------------------------------------------------------
const jupPda = (seeds) => PublicKey.findProgramAddressSync(seeds, JUP_LOCK)[0];
const lockBase = (curve, owner, lockIndex) =>
  pda([Buffer.from('jup_lock_base'), curve.toBuffer(), owner.toBuffer(), u64le(lockIndex)]);

// Any number whose escrow does not exist yet works: a random one lets one wallet send
// several buys at once without two of them picking the same number.
async function freeLockIndex(curve, owner) {
  for (;;) {
    const lockIndex = randomBytes(8).readBigUInt64LE();
    const escrow = jupPda([Buffer.from('escrow'), lockBase(curve, owner, lockIndex).toBuffer()]);
    if (!(await connection.getAccountInfo(escrow))) return lockIndex;
  }
}

function buyInstruction(ctx, solAmount, minTokensOut, lockIndex) {
  const { curve, c, feeRecipient } = ctx;
  const base = lockBase(curve, user, lockIndex);
  const escrow = jupPda([Buffer.from('escrow'), base.toBuffer()]);
  const keys = [
    { pubkey: user, isSigner: true, isWritable: true },
    { pubkey: c.creator, isSigner: false, isWritable: true },
    { pubkey: pda([Buffer.from('config')]), isSigner: false, isWritable: false },
    { pubkey: curve, isSigner: false, isWritable: true },
    { pubkey: mint, isSigner: false, isWritable: false },
    { pubkey: getAssociatedTokenAddressSync(mint, curve, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
    { pubkey: getAssociatedTokenAddressSync(mint, user, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
    // the buyer's Jupiter Lock escrow, created by this buy
    { pubkey: base, isSigner: false, isWritable: true },
    { pubkey: escrow, isSigner: false, isWritable: true },
    { pubkey: getAssociatedTokenAddressSync(mint, escrow, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
    { pubkey: jupPda([Buffer.from('__event_authority')]), isSigner: false, isWritable: false },
    { pubkey: JUP_LOCK, isSigner: false, isWritable: false },
    { pubkey: feeRecipient, isSigner: false, isWritable: true },
    { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
    // remaining account, required: the platform params PDA
    { pubkey: pda([Buffer.from('params')]), isSigner: false, isWritable: false },
  ];
  const data = Buffer.concat([BUY, u64le(solAmount), u64le(minTokensOut), u64le(lockIndex)]);
  return new TransactionInstruction({ programId: PROGRAM_ID, keys, data });
}

function sellInstruction(ctx, tokenAmount, minSolOut) {
  const { curve, c, feeRecipient } = ctx;
  const keys = [
    { pubkey: user, isSigner: true, isWritable: true },
    { pubkey: c.creator, isSigner: false, isWritable: true },
    { pubkey: pda([Buffer.from('config')]), isSigner: false, isWritable: false },
    { pubkey: curve, isSigner: false, isWritable: true },
    { pubkey: mint, isSigner: false, isWritable: false },
    { pubkey: getAssociatedTokenAddressSync(mint, curve, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
    { pubkey: getAssociatedTokenAddressSync(mint, user, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
    { pubkey: feeRecipient, isSigner: false, isWritable: true },
    { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
  ];
  const data = Buffer.concat([SELL, u64le(tokenAmount), u64le(minSolOut)]);
  return new TransactionInstruction({ programId: PROGRAM_ID, keys, data });
}

async function run(instruction, units) {
  const { blockhash } = await connection.getLatestBlockhash('confirmed');
  const tx = new VersionedTransaction(new TransactionMessage({
    payerKey: user,
    recentBlockhash: blockhash,
    instructions: [
      ComputeBudgetProgram.setComputeUnitLimit({ units }),
      ComputeBudgetProgram.setComputeUnitPrice({ microLamports: priority }),
      instruction,
    ],
  }).compileToV0Message());
  if (!signer) {
    const sim = await connection.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true });
    console.log(`simulation: ${sim.value.err ? JSON.stringify(sim.value.err) : 'ok'}, ${sim.value.unitsConsumed} compute units`);
    for (const line of (sim.value.logs ?? []).filter((l) => /Error|failed/.test(l))) console.log(`  ${line}`);
    return;
  }
  tx.sign([signer]);
  const signature = await connection.sendTransaction(tx, { maxRetries: 5 });
  const { value } = await connection.confirmTransaction(signature, 'confirmed');
  if (value.err) throw new Error(`failed: ${JSON.stringify(value.err)} (https://solscan.io/tx/${signature})`);
  console.log(`done: https://solscan.io/tx/${signature}`);
}

// ---- main -------------------------------------------------------------------
const mintInfo = await connection.getAccountInfo(mint);
if (!mintInfo || !mintInfo.owner.equals(TOKEN_2022_PROGRAM_ID)) throw new Error('not a Token-2022 mint');
const curve = curveFromMint(mintInfo.data);
const [curveInfo, configInfo] = await connection.getMultipleAccountsInfo([curve ?? PROGRAM_ID, pda([Buffer.from('config')])]);
if (!curve || !curveInfo || !curveInfo.owner.equals(PROGRAM_ID)) {
  throw new Error('no Likememe bonding curve for this mint (not a Likememe coin, or it has graduated and moved to Raydium)');
}
const c = decodeCurve(curveInfo.data);
if (!c.mint.equals(mint)) throw new Error('the bonding curve does not match this mint');
// GlobalConfig: 8 disc | 32 authority | 32 fee_recipient | ...
const feeRecipient = new PublicKey(configInfo.data.subarray(40, 72));
const ctx = { curve, c, feeRecipient };

const priceSol = Number(c.virtualSol) / 1e9 / (Number(c.virtualTokens) / 1e6);
console.log(`${c.name} (${c.symbol})  curve ${curve.toBase58()}`);
console.log(`price ${priceSol.toExponential(4)} SOL, market cap ${(priceSol * 1e9).toFixed(2)} SOL, ` +
  `progress ${(Number(c.realSol) * 100 / Number(GRADUATION)).toFixed(2)}%${c.complete ? ' (graduated: trade it on Raydium)' : ''}`);

if (action === 'quote') {
  if (opt('buy')) {
    const q = quoteBuy(c, BigInt(Math.round(Number(opt('buy')) * 1e9)));
    console.log(`buy ${opt('buy')} SOL → ${tokens(q.tokensOut)} tokens (${tokens(q.immediate)} now, the rest locked), charged ${sol(q.charged)} SOL, fee ${sol(q.fee)} SOL`);
  }
  if (opt('sell')) {
    const q = quoteSell(c, BigInt(Math.round(Number(opt('sell')) * 10 ** DECIMALS)));
    console.log(`sell ${opt('sell')} tokens → ${sol(q.toSeller)} SOL to the seller, fee ${sol(q.fee)} SOL`);
  }
  process.exit(0);
}

if (!user) {
  console.error('Give --keypair <file> to trade, or --owner <address> to simulate.');
  process.exit(1);
}
if (c.complete || c.migrated) throw new Error('this coin has graduated: trade it on Raydium');

if (action === 'buy') {
  const solAmount = BigInt(Math.round(Number(amountArg) * 1e9));
  if (!(solAmount > 0n) || solAmount > MAX_BUY) throw new Error('a buy is more than 0 and at most 1 SOL, fee included');
  const q = quoteBuy(c, solAmount);
  const minTokensOut = (q.tokensOut * (10_000n - slippageBps)) / 10_000n;
  const lockIndex = await freeLockIndex(curve, user);
  console.log(`buy ${sol(solAmount)} SOL → about ${tokens(q.tokensOut)} tokens (at least ${tokens(minTokensOut)}), ` +
    `${tokens(q.immediate)} free in the wallet, the rest in a Jupiter Lock escrow (lock index ${lockIndex})`);
  await run(buyInstruction(ctx, solAmount, minTokensOut, lockIndex), 400_000);
} else {
  const account = getAssociatedTokenAddressSync(mint, user, true, TOKEN_2022_PROGRAM_ID);
  const balance = BigInt((await connection.getTokenAccountBalance(account)).value.amount);
  const tokenAmount = amountArg === 'all' ? balance : BigInt(Math.round(Number(amountArg) * 10 ** DECIMALS));
  if (!(tokenAmount > 0n) || tokenAmount > balance) throw new Error(`the wallet holds ${tokens(balance)} free tokens`);
  const q = quoteSell(c, tokenAmount);
  const minSolOut = (q.toSeller * (10_000n - slippageBps)) / 10_000n;
  console.log(`sell ${tokens(tokenAmount)} tokens → about ${sol(q.toSeller)} SOL (at least ${sol(minSolOut)})`);
  await run(sellInstruction(ctx, tokenAmount, minSolOut), 120_000);
}
