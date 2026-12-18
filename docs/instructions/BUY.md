# `buy`

Buys tokens of a coin on its bonding curve with an exact amount of SOL. **10%** of the tokens
go to the buyer's wallet at once, **90%** go, in the same instruction, into a **Jupiter Lock
escrow that belongs to the buyer** ([locks and claiming](../LOCKS_AND_CLAIMS.md)).

Signed by the **buyer**.

## Instruction data (32 bytes)

| Offset | Field | Type | Rule |
| --- | --- | --- | --- |
| 0 | discriminator | `[u8; 8]` | `[102,6,61,18,1,218,235,234]` (`sha256("global:buy")[0..8]`) |
| 8 | `sol_amount` | `u64` | lamports offered, **fee included**; at most `1000000000` (1 SOL) (`ExceedsMaxBuy`, 6005) |
| 16 | `min_tokens_out` | `u64` | the least the **whole** buy may give, locked part included (`SlippageExceeded`, 6006) |
| 24 | `lock_index` | `u64` | any number whose lock escrow does not exist yet for this buyer on this coin ([how to choose](../LOCKS_AND_CLAIMS.md#for-bots-choosing-lock_index)) |

## Accounts

| # | Account | Writable | Signer | Address |
| --- | --- | --- | --- | --- |
| 0 | buyer | yes | yes | |
| 1 | creator | yes | | `creator` of the bonding curve (`InvalidCreator`, 6025); receives the creator fee |
| 2 | global config | | | `["config"]` = `XAsGFEzujB3HyHTGufr7rwdcYhmGM4ZB1vtGEHywAU8` |
| 3 | bonding curve | yes | | `["curve", creator, token_index (u64 LE)]` |
| 4 | mint | | | `mint` of the bonding curve (`InvalidMint`, 6024) |
| 5 | trading vault | yes | | Token-2022 associated token account of (mint, bonding curve) |
| 6 | buyer token account | yes | | Token-2022 associated token account of (mint, buyer); **created by the program if missing** (`InvalidBuyerTokenAccount`, 6027) |
| 7 | lock base | yes | | `["jup_lock_base", bonding_curve, buyer, lock_index (u64 LE)]` of Likememe (`InvalidJupiterLock`, 6032) |
| 8 | lock escrow | yes | | `["escrow", lock_base]` of Jupiter Lock; created here |
| 9 | escrow token account | yes | | Token-2022 associated token account of (mint, lock escrow); created here |
| 10 | Jupiter Lock event authority | | | `["__event_authority"]` of Jupiter Lock = `AqUDk3wybxjZujrNbKmjr2YTUZ8RA1a1nyGgs1zSmvTG` |
| 11 | Jupiter Lock program | | | `LocpQgucEQHbqNABEYvBvwoxCPsSbG91A1QaQhQQqjn` (`InvalidJupiterLock`, 6032) |
| 12 | fee recipient | yes | | `8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3` (`InvalidFeeRecipient`, 6022) |
| 13 | Token-2022 program | | | `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` |
| 14 | Associated Token program | | | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` |
| 15 | System program | | | `11111111111111111111111111111111` |
| 16 | Rent sysvar | | | `SysvarRent111111111111111111111111111111111` |
| remaining 0 | platform params | | | `["params"]` = `GARE6qbv46kF5P5nSftK8UB66x2hLi2X1aT7Rzz8ZqNi`, **required** (`MissingPlatformParams`, 6026) |

There is no separate instruction to create the buyer's token account: leave it to the
program, or add an idempotent create before the buy, both work.

## What it costs the buyer

Rent at today's rate (`getMinimumBalanceForRentExemption`):

| | SOL | Comes back? |
| --- | --- | --- |
| `sol_amount` (price + 1.5% fee) | what you offer | the unused part of the last buy before graduation |
| Lock escrow, 296 bytes | 0.0010918 | yes, when the lock is closed after its last claim |
| Escrow token account, 170 bytes | 0.00076735 | yes, closed with the escrow |
| Buyer token account, 170 bytes, if missing | 0.00076735 | only if the wallet closes it later |

## What it does

1. Checks the platform is not paused (`PlatformPaused`, 6011) and the coin has not graduated
   (`AlreadyGraduated` 6007, `AlreadyMigrated` 6008).
2. Prices the buy ([formulas](../BONDING_CURVE.md#how-a-buy-is-priced)):
   `fee = sol_amount × 150 / 10000`, the rest goes into the curve. On the last buy before
   graduation, only the tokens left are sold and only their price is charged.
3. Checks `sol_amount ≤ 1 SOL`, `tokens_out ≥ min_tokens_out`, `tokens_out > 0` (`ZeroBuy`, 6030).
4. Moves the SOL: the curve part to the bonding curve, a third of the fee to the creator,
   the rest of the fee to the fee recipient ([fees](../FEES.md)).
5. Sends all `tokens_out` to the buyer token account, then, signed by the buyer, locks
   `tokens_out − tokens_out × 10 / 100` of them in a new Jupiter Lock escrow
   (`create_vesting_escrow_v2`, the buyer as creator and as recipient):
   - `cliff_time` = now + the lock duration from the platform params (3 days);
   - `frequency` = the tranche interval from the platform params (1 day);
   - `amount_per_period` = locked ÷ 7 (rounded down), `number_of_period` = 6, and
     `cliff_unlock_amount` = the rest (1/7 plus the rounding remainder);
   - `cancel_mode = 0` and `update_recipient_mode = 0`: nobody can cancel the lock or
     change who receives it, not the buyer and not Likememe.

   If the lock cannot be made, the whole buy fails. Emits
   [`JupiterLockCreated`](../EVENTS.md#jupiterlockcreated).
6. Updates the reserves and emits [`BuyEvent`](../EVENTS.md#buyevent). If the curve now holds
   the graduation threshold (85 SOL) or has sold all its tokens, sets `complete` and emits
   [`GraduationReached`](../EVENTS.md).

The lock base PDA only signs the escrow's creation; it has no role afterwards. As the
escrow address comes from it, nobody can create a buyer's escrow in advance.

## Slippage

`min_tokens_out` covers the whole buy. Quote `tokens_out` from the curve account just before
sending and take off your tolerance:

```ts
const fee = (solAmount * 150n) / 10000n;
const tokensOut = vT - (vS * vT) / (vS + (solAmount - fee));
const minTokensOut = (tokensOut * (10000n - slippageBps)) / 10000n;
```

### Buying an exact number of tokens

There is no "exact tokens out" instruction. To get at least `X` tokens, compute the SOL
for them and send that as `sol_amount` with `min_tokens_out = X`:

```ts
const k = vS * vT;
const toCurve = (k + (vT - X) - 1n) / (vT - X) - vS;    // rounded up
let solAmount = (toCurve * 10000n + 9849n) / 9850n;      // add the 1.5% fee back, rounded up
while (solAmount - (solAmount * 150n) / 10000n < toCurve) solAmount++;
```

## Compute units

Simulated on mainnet: about **140,000** compute units for a 0.01 SOL buy that creates the
lock escrow and its token account. Likememe sets a limit of **400,000** per buy.

## Code

[examples/trade.mjs](../../examples/trade.mjs) quotes, simulates and sends buys:

```bash
node trade.mjs quote <MINT> --buy 0.5
node trade.mjs buy <MINT> 0.5 --owner <WALLET>      # simulate only
node trade.mjs buy <MINT> 0.5 --keypair ./id.json   # send
```

The instruction it builds:

```ts
const JUP_LOCK = new PublicKey('LocpQgucEQHbqNABEYvBvwoxCPsSbG91A1QaQhQQqjn');
const jupPda = (seeds) => PublicKey.findProgramAddressSync(seeds, JUP_LOCK)[0];
const curve = /* the coin's bonding curve */;
const lockIndex = randomU64();                                    // any unused index
const base = pda([Buffer.from('jup_lock_base'), curve.toBuffer(), buyer.toBuffer(), u64(lockIndex)]);
const escrow = jupPda([Buffer.from('escrow'), base.toBuffer()]);
const keys = [
  { pubkey: buyer, isSigner: true, isWritable: true },
  { pubkey: curveState.creator, isSigner: false, isWritable: true },
  { pubkey: pda([Buffer.from('config')]), isSigner: false, isWritable: false },
  { pubkey: curve, isSigner: false, isWritable: true },
  { pubkey: mint, isSigner: false, isWritable: false },
  { pubkey: getAssociatedTokenAddressSync(mint, curve, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
  { pubkey: getAssociatedTokenAddressSync(mint, buyer, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
  { pubkey: base, isSigner: false, isWritable: true },
  { pubkey: escrow, isSigner: false, isWritable: true },
  { pubkey: getAssociatedTokenAddressSync(mint, escrow, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
  { pubkey: jupPda([Buffer.from('__event_authority')]), isSigner: false, isWritable: false },
  { pubkey: JUP_LOCK, isSigner: false, isWritable: false },
  { pubkey: FEE_RECIPIENT, isSigner: false, isWritable: true },
  { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
  { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
  { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
  { pubkey: pda([Buffer.from('params')]), isSigner: false, isWritable: false }, // remaining, required
];
const data = Buffer.concat([Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]), u64(solAmount), u64(minTokensOut), u64(lockIndex)]);
```
