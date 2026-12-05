# `buy`

Buys tokens of a coin on its bonding curve with an exact amount of SOL. **10%** of the tokens
go to the buyer's wallet at once, **90%** are locked for the buyer in a new `TokenLock`
([locks and claiming](../LOCKS_AND_CLAIMS.md)).

Signed by the **buyer**.

## Instruction data (32 bytes)

| Offset | Field | Type | Rule |
| --- | --- | --- | --- |
| 0 | discriminator | `[u8; 8]` | `[102,6,61,18,1,218,235,234]` (`sha256("global:buy")[0..8]`) |
| 8 | `sol_amount` | `u64` | lamports offered, **fee included**; at most `1000000000` (1 SOL) (`ExceedsMaxBuy`, 6005) |
| 16 | `min_tokens_out` | `u64` | the least the **whole** buy may give, locked part included (`SlippageExceeded`, 6006) |
| 24 | `lock_index` | `u64` | an index with no open lock for this buyer on this coin ([how to choose](../LOCKS_AND_CLAIMS.md#for-bots-choosing-lock_index)) |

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
| 7 | token lock | yes | | `["lock", bonding_curve, buyer, lock_index (u64 LE)]`, created here |
| 8 | lock counter | yes | | `["lock_counter", bonding_curve, buyer]`, created if missing |
| 9 | global lock counter | yes | | `["global_locks", bonding_curve]` |
| 10 | fee recipient | yes | | `8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3` (`InvalidFeeRecipient`, 6022) |
| 11 | Token-2022 program | | | `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` |
| 12 | Associated Token program | | | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` |
| 13 | System program | | | `11111111111111111111111111111111` |
| 14 | Rent sysvar | | | `SysvarRent111111111111111111111111111111111` |
| remaining 0 | platform params | | | `["params"]` = `GARE6qbv46kF5P5nSftK8UB66x2hLi2X1aT7Rzz8ZqNi`, **required** (`MissingPlatformParams`, 6026) |

There is no separate instruction to create the buyer's token account: leave it to the
program, or add an idempotent create before the buy, both work.

## What it costs the buyer

| | SOL | Comes back? |
| --- | --- | --- |
| `sol_amount` (price + 1.5% fee) | what you offer | the unused part of the last buy before graduation |
| Token lock, 225 bytes | 0.00179324 | yes, when the lock is fully claimed |
| Lock counter, 81 bytes, when the wallet has no open lock on this coin | 0.00106172 | yes, when its last lock closes |
| Buyer token account, 170 bytes, if missing | 0.00151384 | only if the wallet closes it later |

## What it does

1. Checks the platform is not paused (`PlatformPaused`, 6011), the coin has not graduated
   (`AlreadyGraduated` 6007, `AlreadyMigrated` 6008), and the buyer has fewer than 100 open
   locks on this coin (`TooManyLocks`, 6013).
2. Prices the buy ([formulas](../BONDING_CURVE.md#how-a-buy-is-priced)):
   `fee = sol_amount × 150 / 10000`, the rest goes into the curve. On the last buy before
   graduation, only the tokens left are sold and only their price is charged.
3. Checks `sol_amount ≤ 1 SOL`, `tokens_out ≥ min_tokens_out`, `tokens_out > 0` (`ZeroBuy`, 6030).
4. Moves the SOL: the curve part to the bonding curve, a third of the fee to the creator,
   the rest of the fee to the fee recipient ([fees](../FEES.md)).
5. Sends `tokens_out × 10 / 100` to the buyer token account, records the other 90% in the
   new `TokenLock` (seven equal parts, the last one with the remainder) with the lock
   schedule copied from the platform params.
6. Updates the reserves and emits [`BuyEvent`](../EVENTS.md#buyevent). If the curve now holds
   the graduation threshold (85 SOL) or has sold all its tokens, sets `complete` and emits
   [`GraduationReached`](../EVENTS.md).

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

Measured on mainnet: **50,421** and **52,221** compute units for buys from a wallet that
already had its token account and lock counter, **56,451** for a first buy that created both.
Likememe sets a limit of **200,000** per buy.

## Code

[examples/trade.mjs](../../examples/trade.mjs) quotes, simulates and sends buys:

```bash
node trade.mjs quote <MINT> --buy 0.5
node trade.mjs buy <MINT> 0.5 --owner <WALLET>      # simulate only
node trade.mjs buy <MINT> 0.5 --keypair ./id.json   # send
```

The instruction it builds:

```ts
const curve = /* the coin's bonding curve */;
const keys = [
  { pubkey: buyer, isSigner: true, isWritable: true },
  { pubkey: curveState.creator, isSigner: false, isWritable: true },
  { pubkey: pda([Buffer.from('config')]), isSigner: false, isWritable: false },
  { pubkey: curve, isSigner: false, isWritable: true },
  { pubkey: mint, isSigner: false, isWritable: false },
  { pubkey: getAssociatedTokenAddressSync(mint, curve, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
  { pubkey: getAssociatedTokenAddressSync(mint, buyer, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
  { pubkey: pda([Buffer.from('lock'), curve.toBuffer(), buyer.toBuffer(), u64(lockIndex)]), isSigner: false, isWritable: true },
  { pubkey: pda([Buffer.from('lock_counter'), curve.toBuffer(), buyer.toBuffer()]), isSigner: false, isWritable: true },
  { pubkey: pda([Buffer.from('global_locks'), curve.toBuffer()]), isSigner: false, isWritable: true },
  { pubkey: FEE_RECIPIENT, isSigner: false, isWritable: true },
  { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
  { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
  { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
  { pubkey: pda([Buffer.from('params')]), isSigner: false, isWritable: false }, // remaining, required
];
const data = Buffer.concat([Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]), u64(solAmount), u64(minTokensOut), u64(lockIndex)]);
```
