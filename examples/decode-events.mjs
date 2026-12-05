// Decode the Likememe program's events from a transaction.
//
//   npm install
//   node decode-events.mjs <TRANSACTION_SIGNATURE> [--rpc <url>]
//
// The program emits Anchor events with emit!(): each one is a
// "Program data: <base64>" log line written while the program is running,
// and starts with the 8-byte discriminator sha256("event:<Name>")[0..8].

import { Connection, PublicKey } from '@solana/web3.js';

const PROGRAM_ID = 'Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like';

const signature = process.argv[2];
const rpcIndex = process.argv.indexOf('--rpc');
const rpc = rpcIndex > 0 ? process.argv[rpcIndex + 1] : 'https://api.mainnet-beta.solana.com';
if (!signature) {
  console.error('usage: node decode-events.mjs <TRANSACTION_SIGNATURE> [--rpc <url>]');
  process.exit(1);
}

// A tiny Borsh reader: enough for these events.
class Reader {
  constructor(buf) { this.b = buf; this.o = 0; }
  u8() { return this.b[this.o++]; }
  bool() { return this.u8() !== 0; }
  u64() { const v = this.b.readBigUInt64LE(this.o); this.o += 8; return v; }
  i64() { const v = this.b.readBigInt64LE(this.o); this.o += 8; return v; }
  pubkey() { const v = new PublicKey(this.b.subarray(this.o, this.o + 32)).toBase58(); this.o += 32; return v; }
  string() { const n = this.b.readUInt32LE(this.o); this.o += 4; const v = this.b.toString('utf8', this.o, this.o + n); this.o += n; return v; }
  option(read) { return this.u8() === 1 ? read() : null; }
}

const EVENTS = {
  // name: [discriminator, decoder]
  TokenCreated: [[236, 19, 41, 255, 130, 78, 147, 172], (r) => ({
    mint: r.pubkey(), creator: r.pubkey(), tokenIndex: r.u64(),
    name: r.string(), symbol: r.string(), uri: r.string(),
    twitter: r.option(() => r.string()), telegram: r.option(() => r.string()), website: r.option(() => r.string()),
    virtualToken: r.u64(), virtualSol: r.u64(), timestamp: r.i64(),
  })],
  BuyEvent: [[103, 244, 82, 31, 44, 245, 119, 119], (r) => ({
    buyer: r.pubkey(), mint: r.pubkey(), solAmount: r.u64(), tokensReceived: r.u64(),
    immediateTokens: r.u64(), lockedTokens: r.u64(), fee: r.u64(), timestamp: r.i64(),
  })],
  SellEvent: [[62, 47, 55, 10, 165, 3, 220, 42], (r) => ({
    seller: r.pubkey(), mint: r.pubkey(), tokenAmount: r.u64(), solReceived: r.u64(), fee: r.u64(), timestamp: r.i64(),
  })],
  ClaimEvent: [[93, 15, 70, 170, 48, 140, 212, 219], (r) => ({
    owner: r.pubkey(), mint: r.pubkey(), amount: r.u64(), daysClaimed: r.u64(), timestamp: r.i64(), fullyClaimed: r.bool(),
  })],
  GraduationReached: [[221, 73, 227, 216, 30, 135, 91, 67], (r) => ({
    mint: r.pubkey(), solCollected: r.u64(), tokensReserved: r.u64(), timestamp: r.i64(),
  })],
};

function decode(data) {
  for (const [name, [disc, read]] of Object.entries(EVENTS)) {
    if (disc.every((b, i) => data[i] === b)) return { event: name, ...read(new Reader(data.subarray(8))) };
  }
  return null;
}

/** "Program data:" lines written by the Likememe program itself (not by a CPI it made). */
function programDataLines(logs) {
  const stack = [];
  const out = [];
  for (const line of logs) {
    const invoke = line.match(/^Program (\w+) invoke \[\d+\]$/);
    if (invoke) { stack.push(invoke[1]); continue; }
    if (/^Program \w+ (success|failed)/.test(line)) { stack.pop(); continue; }
    if (line.startsWith('Program data: ') && stack[stack.length - 1] === PROGRAM_ID) out.push(line.slice(14));
  }
  return out;
}

const connection = new Connection(rpc, 'confirmed');
const tx = await connection.getTransaction(signature, { maxSupportedTransactionVersion: 0, commitment: 'confirmed' });
if (!tx) throw new Error('transaction not found');

const sol = (lamports) => Number(lamports) / 1e9;
const tok = (raw) => Number(raw) / 1e6;
for (const b64 of programDataLines(tx.meta?.logMessages ?? [])) {
  const event = decode(Buffer.from(b64, 'base64'));
  if (!event) continue;
  const printable = Object.fromEntries(Object.entries(event).map(([k, v]) => [k, typeof v === 'bigint' ? v.toString() : v]));
  console.log(printable);
  if (event.event === 'BuyEvent') {
    // What went into the curve, per whole token.
    const price = sol(event.solAmount - event.fee) / tok(event.tokensReceived);
    console.log(`  price paid ≈ ${price.toExponential(6)} SOL per token, fee ${sol(event.fee)} SOL`);
  }
  if (event.event === 'SellEvent') {
    const price = sol(event.solReceived + event.fee) / tok(event.tokenAmount);
    console.log(`  price received ≈ ${price.toExponential(6)} SOL per token, fee ${sol(event.fee)} SOL`);
  }
}
