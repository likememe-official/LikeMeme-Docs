# Program reference

Program `Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like` (Anchor) on Solana mainnet. Every
instruction, account and event is described in the IDL: [idl/like_token_platform.json](../idl/like_token_platform.json),
also stored on chain in the IDL account `7VyexTTwC6n4smSudNgZFwobmiVLHxhN1CcGDZuFxHyW`.
This page explains the state an integrator reads and what each user instruction does.

Coins use the **Token-2022** program (`TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb`).
All accounts below are Anchor accounts: 8 bytes of discriminator
(`sha256("account:<Name>")[0..8]`), then the fields in Borsh, in the order shown.

## Addresses

| Account | Seeds | Mainnet address |
| --- | --- | --- |
| Global config | `["config"]` | `XAsGFEzujB3HyHTGufr7rwdcYhmGM4ZB1vtGEHywAU8` |
| Platform params | `["params"]` | `GARE6qbv46kF5P5nSftK8UB66x2hLi2X1aT7Rzz8ZqNi` |
| Bonding curve | `["curve", creator, token_index (u64 little-endian)]` | one per coin |
| Trading vault | Token-2022 associated token account of (mint, bonding curve) | one per coin |
| Reserve vault | `["dex_vault", mint]` | one per coin |
| Global lock counter | `["global_locks", bonding_curve]` | one per coin |
| Lock base | `["jup_lock_base", bonding_curve, buyer, lock_index (u64 little-endian)]` | one per buy since 17 Dec 2026; signs its Jupiter Lock escrow `["escrow", lock_base]` |
| Token lock | `["lock", bonding_curve, owner, lock_index (u64 little-endian)]` | one per buy before 17 Dec 2026 |
| Lock counter | `["lock_counter", bonding_curve, owner]` | one per wallet and coin (locks before 17 Dec 2026) |
| Graduator | `["graduator", mint]` | the Raydium pool's creator at graduation |
| Raydium pool | `["cpmm_pool", mint]` | the coin's pool after graduation |
| Fee Key mints | `["fee_key", mint, 0]` (creator), `["fee_key", mint, 1]` (platform) | the two Burn & Earn Fee Keys |

The trading vault holds the tokens the curve has not sold yet, and the tokens of locks made
before 17 December 2026. Locks made since then are held by their Jupiter Lock escrows. The
reserve vault holds the 206,900,000 tokens kept for the Raydium pool.

### From a mint to its bonding curve

The curve's seeds use the creator and the coin's index, not the mint:

- the mint's `MetadataPointer` authority **is** the bonding curve address; or
- `getProgramAccounts` on the program with a `memcmp` at offset 8 on the mint finds the
  coin's `BondingCurve` account.

`creator` and `token_index` are then read from that account. The `TokenCreated` event also
carries mint, creator and token index together.

## State

The examples are real mainnet accounts, read on 4 December 2026, from the coin LIKEMEME
(mint `GRBBoFyUPjyKm5u8gNDTuL6EeBYtvSXF64KZZAKWseLk`, created by
`A9tT9Ly69avGfkDwo9MmjqHn7W6kddRC2g2FTe8pEpt8` with a first buy of 0.1 SOL).

### PlatformParams

`GARE6qbv46kF5P5nSftK8UB66x2hLi2X1aT7Rzz8ZqNi`, 33 bytes. The graduation threshold and the
lock schedule.

```json
{
  "graduation_sol_threshold": 85000000000,
  "lock_duration_seconds": 259200,
  "tranche_interval_seconds": 86400,
  "bump": 254
}
```

- `graduation_sol_threshold`: 85 SOL in the curve makes a coin graduate.
- `lock_duration_seconds`: 3 days before the first part of a lock opens.
- `tranche_interval_seconds`: 1 day between two parts.

Each lock copies the two durations when it is created: a later change of the params only
applies to new buys and never moves the dates of an existing lock.

`buy` and `claim_unlocked` both need this account as their first remaining account.

### Global config

`XAsGFEzujB3HyHTGufr7rwdcYhmGM4ZB1vtGEHywAU8`. The fields an integrator uses:

```json
{
  "fee_recipient": "8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3",
  "total_tokens_created": 1,
  "paused": false
}
```

- `fee_recipient`: receives the creation fee and the platform part of every trading fee.
  `create`, `buy` and `sell` refuse any other address (`InvalidFeeRecipient`, 6022).
- `total_tokens_created`: the number of coins created so far, and the `token_index` the next
  `create` must use.
- `paused`: while `true`, `create`, `buy` and `sell` fail with `PlatformPaused` (6011).
  `claim_unlocked` keeps working.

The other fields of this account are administrative.

### BondingCurve

One per coin. The three strings are length-prefixed (`u32` + UTF-8), so the fields after
them have no fixed offset. LIKEMEME's, `HMt6JcczNNwFyXQMkF5zyX5xkaGYUqCMSGgD7sdHwdaZ`, after its
first buy:

```json
{
  "mint": "GRBBoFyUPjyKm5u8gNDTuL6EeBYtvSXF64KZZAKWseLk",
  "creator": "A9tT9Ly69avGfkDwo9MmjqHn7W6kddRC2g2FTe8pEpt8",
  "token_index": 0,
  "name": "LikeMeme",
  "symbol": "LIKEMEME",
  "uri": "https://gateway.pinata.cloud/ipfs/QmfF6PcE1RC2n7EBwzPKvV9QGSGcDRivfFS4mhdgEZ5gMm",
  "virtual_token_reserves": 1069488512716580,
  "virtual_sol_reserves": 30098500000,
  "real_token_reserves": 789588512716580,
  "real_sol_reserves": 98500000,
  "total_supply": 1000000000000000,
  "complete": false,
  "migrated": false,
  "created_at": 1796371490,
  "last_trade_timestamp": 1796371490,
  "bump": 254
}
```

- `virtual_*` reserves give the price; `real_*` reserves are what the curve really holds:
  `real_token_reserves` is what it can still sell, `real_sol_reserves` the SOL it has
  collected (the graduation threshold is checked against it). See
  [Bonding curve](BONDING_CURVE.md#reserves-and-price) for the formulas.
- `complete`: the coin reached graduation; trading on the curve has stopped.
- `migrated`: the coin's liquidity has moved to Raydium. The account is then closed, so an
  indexer should keep the last state it saw.
- `created_at`, `last_trade_timestamp`: unix seconds (`last_trade_timestamp` is 0 until the
  first trade).

Here the price is `0.0300985 / 1069488512.71658` ≈ **2.8143 × 10⁻⁸ SOL**, a market cap of about
**28.14 SOL**, and the progress to graduation is `0.0985 / 85` ≈ 0.12%.

### TokenLock

One per buy made before 17 December 2026 (later buys lock in Jupiter Lock escrows), 225 bytes,
rent paid by the buyer and given back when the lock is fully claimed. The lock of LIKEMEME's first buy,
`Fn5GK9GmEJBBwCD6xe2wmXXTiopfSsLNuY4JQDuxva63`:

```json
{
  "owner": "A9tT9Ly69avGfkDwo9MmjqHn7W6kddRC2g2FTe8pEpt8",
  "mint": "GRBBoFyUPjyKm5u8gNDTuL6EeBYtvSXF64KZZAKWseLk",
  "lock_index": 0,
  "total_locked": 3160338555078,
  "total_claimed": 0,
  "purchase_timestamp": 1796371490,
  "unlock_schedule": [451476936439, 451476936439, 451476936439, 451476936439, 451476936439, 451476936439, 451476936444],
  "claimed_per_tranche": [false, false, false, false, false, false, false],
  "bump": 253,
  "curve_creator": "A9tT9Ly69avGfkDwo9MmjqHn7W6kddRC2g2FTe8pEpt8",
  "curve_token_index": 0,
  "curve_bump": 254,
  "lock_duration_seconds": 259200,
  "tranche_interval_seconds": 86400
}
```

| Offset | Field | Type | |
| --- | --- | --- | --- |
| 8 | owner | Pubkey | the wallet that bought; the only one that can claim |
| 40 | mint | Pubkey | |
| 72 | lock_index | u64 | chosen by the buyer, part of the lock's address |
| 80 | total_locked | u64 | 90% of the buy |
| 88 | total_claimed | u64 | |
| 96 | purchase_timestamp | i64 | unix seconds |
| 104 | unlock_schedule | [u64; 7] | `total_locked / 7` each; the last part also gets the remainder |
| 160 | claimed_per_tranche | [bool; 7] | |
| 167 | bump | u8 | |
| 168 | curve_creator | Pubkey | with the next two: the curve's seeds, used to claim |
| 200 | curve_token_index | u64 | |
| 208 | curve_bump | u8 | |
| 209 | lock_duration_seconds | i64 | copied from the params at the buy |
| 217 | tranche_interval_seconds | i64 | copied from the params at the buy |

Part `i` (0 to 6) opens at `purchase_timestamp + lock_duration_seconds + i × tranche_interval_seconds`.
For this lock: part 0 on 7 December 2026 at 08:04:50 UTC (`1796630690`), then one more each
day until part 6 on 13 December (`1797149090`).

A wallet's locks are found with `getProgramAccounts`: `dataSize` 225 and a `memcmp` at
offset 8 on the wallet (and at offset 40 on a mint, for one coin only).

### LockCounter and GlobalLockCounter

| Account | Fields | Size | Example (LIKEMEME) |
| --- | --- | --- | --- |
| LockCounter `["lock_counter", curve, owner]` | `owner: Pubkey, mint: Pubkey, count: u64, bump: u8` | 81 bytes, rent 0.00106172 SOL | `3JfK8SJgD62efHcKq7jNSAkfzjpWniAHnHCaTKk3itj2`: count 1 |
| GlobalLockCounter `["global_locks", curve]` | `bonding_curve: Pubkey, total_active: u64, bump: u8` | 49 bytes | `3JTgA9tzJFunFbDC7Dn4KET4nz1EwFSp2xq7g32PPsb6`: total_active 1 |

`count` is the number of open locks a wallet has on a coin (at most 100). The lock counter
is created by the wallet's first buy, paid by the buyer, and closed (rent back to the
owner) when its last lock is fully claimed.

### The coin's mint

A Token-2022 mint, 6 decimals, supply `1000000000000000`, mint authority and freeze
authority `null`. Its extensions:

- `MetadataPointer`: authority = the bonding curve, metadata address = the mint itself.
- `TokenMetadata`: update authority `null` (nobody can change it), and

```json
{
  "name": "LikeMeme",
  "symbol": "LIKEMEME",
  "uri": "https://gateway.pinata.cloud/ipfs/QmfF6PcE1RC2n7EBwzPKvV9QGSGcDRivfFS4mhdgEZ5gMm",
  "additionalMetadata": [
    ["createdOn", "https://likememe.fun"],
    ["twitter", "https://x.com/likelamm"],
    ["website", "https://likememe.fun"]
  ]
}
```

`createdOn` is on every coin; `twitter`, `telegram` and `website` only when the creator gave
them. The `uri` points to a JSON file with the name, symbol, description and image.

## Instructions

Instruction data is the 8-byte discriminator `sha256("global:<name>")[0..8]` followed by the
arguments in Borsh. Each instruction has its own page with the full account list (order,
addresses, writable and signer), the data layout, the costs, measured compute units and
code: [`create`](instructions/CREATE.md), [`buy`](instructions/BUY.md),
[`sell`](instructions/SELL.md), [`claim_unlocked`](instructions/CLAIM_UNLOCKED.md),
[`graduate`](instructions/GRADUATE.md), [`lock_graduated_liquidity`](instructions/LOCK_GRADUATED_LIQUIDITY.md).
Calling them from another program: [CPI](CPI.md).

### `create(token_index, name, symbol, uri, twitter, telegram, website)`

Creates a coin. Signed by the creator **and** by a new keypair that becomes the mint.

- `token_index` must equal `total_tokens_created` in the global config, or the instruction
  fails with `InvalidTokenIndex` (6019). When two coins are created at the same moment, one
  of them fails and is sent again with the next index.
- `name` ≤ 32 bytes, `symbol` ≤ 10, `uri` ≤ 200, each link ≤ 100 (`NameTooLong` 6000,
  `SymbolTooLong` 6001, `UriTooLong` 6002).

It creates the mint and its metadata (as above), the bonding curve with the
[starting reserves](BONDING_CURVE.md#reserves-and-price), the trading vault, the reserve vault
and the global lock counter. It mints 793,100,000 tokens into the trading vault and
206,900,000 into the reserve vault, revokes the mint authority, charges the 0.08 SOL
creation fee, adds 1 to `total_tokens_created` and emits `TokenCreated`. The creator pays
the rent of these accounts.

On likememe.fun the creator's first buy (optional) is sent in the same transaction, right
after `create`.

### `buy(sol_amount, min_tokens_out, lock_index)`

Buys tokens with SOL. Signed by the buyer.

- `sol_amount` includes the 1.5% fee and is at most 1 SOL (`ExceedsMaxBuy`, 6005).
- `min_tokens_out` is checked against the whole buy, locked part included
  (`SlippageExceeded`, 6006). Only 10% of it reaches the wallet now.
- The platform params PDA `["params"]` must be the first remaining account (read-only),
  or the buy fails with `MissingPlatformParams` (6026).
- `lock_index` must be a number whose lock escrow does not exist yet for that wallet on
  that coin (a random u64 works): see [choosing lock_index](LOCKS_AND_CLAIMS.md#for-bots-choosing-lock_index).
- `creator` must be the coin's creator (`InvalidCreator`, 6025) and `fee_recipient` the
  global config's (`InvalidFeeRecipient`, 6022).
- `buyer_token_account` must be the buyer's Token-2022 associated token account for the mint
  (`InvalidBuyerTokenAccount`, 6027); the program creates it if it is missing.

It prices the buy (see [How a buy is priced](BONDING_CURVE.md#how-a-buy-is-priced)), moves the
SOL to the curve, pays the fee (platform and creator), sends the tokens to the buyer and
locks 90% of them in a new Jupiter Lock escrow of the buyer (`JupiterLockCreated`), updates
the reserves and emits `BuyEvent`. When the curve reaches the threshold, it also sets
`complete` and emits `GraduationReached`.

### `sell(token_amount, min_sol_out)`

Sells tokens for SOL. Signed by the seller.

- `min_sol_out` is checked against the SOL the seller receives, after the fee
  (`SlippageExceeded`, 6006).
- Only tokens in the seller's wallet can be sold; locked tokens must be claimed first.

It moves the tokens from the seller's Token-2022 account to the trading vault, pays the
seller and the fee from the curve's SOL, updates the reserves and emits `SellEvent`.

### `claim_unlocked(curve_creator, curve_token_index, lock_index)`

For locks made before 17 December 2026 (`TokenLock`); later locks are claimed from Jupiter
Lock ([how](LOCKS_AND_CLAIMS.md#option-3--build-the-claim-yourself)).
Releases the open parts of one lock to its owner. Signed by the owner. The three arguments
are copied from the lock (offsets 168, 200 and 72).

| # | Account | |
| --- | --- | --- |
| 0 | owner (the wallet that bought) | writable, signer |
| 1 | mint | |
| 2 | bonding curve address `["curve", curve_creator, curve_token_index]` (only its address is used; it works after graduation too) | |
| 3 | trading vault | writable |
| 4 | owner's Token-2022 token account (created if missing) | writable |
| 5 | token lock | writable |
| 6 | lock counter `["lock_counter", bonding_curve, owner]` | writable |
| 7 | global lock counter `["global_locks", bonding_curve]` | writable |
| 8 | Token-2022 program | |
| 9 | Associated Token program | |
| 10 | System program | |
| remaining | platform params `["params"]` | |

It pays every part that is open and not yet claimed, and emits `ClaimEvent`. When the last
part is paid, the lock closes and its rent goes back to the owner.
[examples/claim-locks.mjs](../examples/claim-locks.mjs) is a complete implementation.

### `graduate` and `lock_graduated_liquidity`

The two steps that move a complete curve to its Raydium pool. Anyone may send them; no
account signs but the fee payer. See [Graduation](GRADUATION.md),
[`graduate`](instructions/GRADUATE.md) and [`lock_graduated_liquidity`](instructions/LOCK_GRADUATED_LIQUIDITY.md).

### Other instructions

The other instructions in the IDL are administrative: only the platform can sign them
(setting up the program and its params, pausing trading). Users, bots and wallets never
need them. There is no instruction that lets anyone take a coin's
SOL or tokens out of the curve.

## Discriminators

| Name | Bytes | Hex |
| --- | --- | --- |
| instruction `create` | `[24,30,200,40,5,28,7,119]` | `181ec828051c0777` |
| instruction `buy` | `[102,6,61,18,1,218,235,234]` | `66063d1201daebea` |
| instruction `sell` | `[51,230,133,164,1,127,131,173]` | `33e685a4017f83ad` |
| instruction `claim_unlocked` | `[70,139,1,246,166,193,64,143]` | `468b01f6a6c1408f` |
| instruction `graduate` | `[45,235,225,181,17,218,64,130]` | `2debe1b511da4082` |
| instruction `lock_graduated_liquidity` | `[28,54,72,73,35,3,59,238]` | `1c36484923033bee` |
| account `BondingCurve` | `[23,183,248,55,96,216,172,96]` | `17b7f83760d8ac60` |
| account `TokenLock` | `[73,228,144,241,154,44,93,238]` | `49e490f19a2c5dee` |
| account `LockCounter` | `[206,162,70,243,233,176,193,70]` | `cea246f3e9b0c146` |
| account `GlobalLockCounter` | `[227,218,122,0,59,177,89,193]` | `e3da7a003bb159c1` |
| account `PlatformParams` | `[67,65,192,159,179,72,116,226]` | `4341c09fb34874e2` |

Event discriminators are in [Events](EVENTS.md).

## Errors

Custom errors start at 6000; the full list is in the IDL. The ones creators, traders, bots
and wallets can meet:

| Code | Name | Meaning |
| --- | --- | --- |
| 6000 | NameTooLong | name over 32 bytes |
| 6001 | SymbolTooLong | symbol over 10 bytes |
| 6002 | UriTooLong | URI over 200 bytes, or a link over 100 |
| 6005 | ExceedsMaxBuy | more than 1 SOL in one buy |
| 6006 | SlippageExceeded | fewer tokens (buy) or less SOL (sell) than the minimum |
| 6007 | AlreadyGraduated | the coin has graduated; trade it on Raydium |
| 6008 | AlreadyMigrated | the coin has moved to Raydium |
| 6009 | TokensStillLocked | the first 3 days of that lock are not over |
| 6010 | NothingToClaim | no new part has opened since the last claim |
| 6011 | PlatformPaused | trading and creation are paused |
| 6017 | InsufficientFunds | the curve cannot pay this sell |
| 6019 | InvalidTokenIndex | `token_index` is not `total_tokens_created`: read it again and resend |
| 6021 | Unauthorized | the claim arguments do not match the lock |
| 6022 | InvalidFeeRecipient | wrong fee recipient account |
| 6023 | UnauthorizedLock | the signer is not the lock's owner |
| 6024 | InvalidMint | the mint does not match the coin or the lock |
| 6025 | InvalidCreator | the creator account is not the coin's creator |
| 6026 | MissingPlatformParams | the `["params"]` PDA was not passed as remaining account |
| 6027 | InvalidBuyerTokenAccount | not the buyer's Token-2022 associated token account for this mint |
| 6030 | ZeroBuy | the buy would receive no tokens |
| 6031 | InvalidDexVault | the reserve vault passed to `create` is not `["dex_vault", mint]` |
| 6032 | InvalidJupiterLock | the Jupiter Lock program or the lock base passed to `buy` is not the expected one |
| 6033 | GraduationTooSmall | the curve's SOL cannot pay the graduation costs and seed the pool with 0.5 SOL |
| 6034 | InvalidRaydiumAccount | a Raydium account passed to a graduation step is not the expected one |
| 6035 | RaydiumPoolCreationOff | Raydium has turned pool creation off for the AmmConfig |
| 6036 | RaydiumPoolFeeTooHigh | Raydium's pool-creation fee is above 0.5 SOL |
| 6037 | NothingToLock | the graduator holds no LP to lock |
