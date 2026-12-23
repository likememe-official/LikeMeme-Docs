# `claim_unlocked`

Pays the owner of a `TokenLock` every part of it that has opened and is not claimed yet.
`TokenLock`s are the locks of buys made before 17 December 2026; later buys lock in a Jupiter
Lock escrow of the buyer, claimed from Jupiter Lock
([how](../LOCKS_AND_CLAIMS.md#option-3--build-the-claim-yourself)).
The rule (3 days, then one seventh a day) and the ways to claim without code are in
[Locks and claiming](../LOCKS_AND_CLAIMS.md).

Signed by the **lock's owner**, the wallet that made the buy. Nobody else can claim, and the
tokens can only go to that wallet.

A claim always works, before and after the coin's graduation.

## Instruction data (56 bytes)

| Offset | Field | Type | Rule |
| --- | --- | --- | --- |
| 0 | discriminator | `[u8; 8]` | `[70,139,1,246,166,193,64,143]` (`sha256("global:claim_unlocked")[0..8]`) |
| 8 | `curve_creator` | `Pubkey` | copied from the lock, offset 168 |
| 40 | `curve_token_index` | `u64` | copied from the lock, offset 200 |
| 48 | `lock_index` | `u64` | copied from the lock, offset 72 |

All three must match the lock (`Unauthorized`, 6021).

## Accounts

| # | Account | Writable | Signer | Address |
| --- | --- | --- | --- | --- |
| 0 | owner | yes | yes | `owner` of the lock (`UnauthorizedLock`, 6023) |
| 1 | mint | | | `mint` of the lock (`InvalidMint`, 6024) |
| 2 | bonding curve | | | `["curve", curve_creator, curve_token_index (u64 LE)]`; only its address is used, so it works after the curve account is closed |
| 3 | trading vault | yes | | Token-2022 associated token account of (mint, bonding curve) |
| 4 | owner token account | yes | | Token-2022 associated token account of (mint, owner); created if missing, paid by the owner |
| 5 | token lock | yes | | `["lock", bonding_curve, owner, lock_index (u64 LE)]` |
| 6 | lock counter | yes | | `["lock_counter", bonding_curve, owner]` (it may already be closed: that is fine) |
| 7 | global lock counter | yes | | `["global_locks", bonding_curve]` |
| 8 | Token-2022 program | | | `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` |
| 9 | Associated Token program | | | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` |
| 10 | System program | | | `11111111111111111111111111111111` |
| remaining 0 | platform params | | | `["params"]` = `GARE6qbv46kF5P5nSftK8UB66x2hLi2X1aT7Rzz8ZqNi`, **required** (`MissingPlatformParams`, 6026) |

## What it does

1. Uses the lock's **own** `lock_duration_seconds` and `tranche_interval_seconds` (copied at
   the buy). Before `purchase_timestamp + lock_duration_seconds` it fails with
   `TokensStillLocked` (6009).
2. Part `i` (0 to 6) is open from `purchase_timestamp + lock_duration_seconds + i × tranche_interval_seconds`.
   Every open part not claimed yet is added up and marked claimed. Nothing new: `NothingToClaim` (6010).
3. Moves that amount from the trading vault to the owner token account and emits
   [`ClaimEvent`](../EVENTS.md).
4. When the lock is fully claimed: closes it (the rent paid at the buy goes back to the owner), takes 1
   off the global lock counter and the lock counter, and closes the lock counter when it
   reaches 0 (its rent also goes back to the owner).

One instruction claims one lock. Several claims fit in one transaction.

## Compute units

LikeMeme sets a limit of **400,000** for a claim transaction.

## Code

[examples/claim-locks.mjs](../../examples/claim-locks.mjs) finds every lock of a wallet,
shows what is claimable, and claims:

```bash
node claim-locks.mjs --owner <WALLET>          # look only
node claim-locks.mjs --keypair ./id.json       # claim everything open
```
