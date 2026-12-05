# `sell`

Sells tokens of a coin back to its bonding curve for SOL. Only tokens in the seller's wallet
can be sold: locked tokens must be [claimed](CLAIM_UNLOCKED.md) first.

Signed by the **seller**.

## Instruction data (24 bytes)

| Offset | Field | Type | Rule |
| --- | --- | --- | --- |
| 0 | discriminator | `[u8; 8]` | `[51,230,133,164,1,127,131,173]` (`sha256("global:sell")[0..8]`) |
| 8 | `token_amount` | `u64` | base units to sell (1 token = 10^6) |
| 16 | `min_sol_out` | `u64` | the least the seller may receive, **after** the fee (`SlippageExceeded`, 6006) |

## Accounts

| # | Account | Writable | Signer | Address |
| --- | --- | --- | --- | --- |
| 0 | seller | yes | yes | |
| 1 | creator | yes | | `creator` of the bonding curve (`InvalidCreator`, 6025); receives the creator fee |
| 2 | global config | | | `["config"]` = `XAsGFEzujB3HyHTGufr7rwdcYhmGM4ZB1vtGEHywAU8` |
| 3 | bonding curve | yes | | `["curve", creator, token_index (u64 LE)]` |
| 4 | mint | | | `mint` of the bonding curve (`InvalidMint`, 6024) |
| 5 | trading vault | yes | | Token-2022 associated token account of (mint, bonding curve) |
| 6 | seller token account | yes | | Token-2022 associated token account of (mint, seller); must exist |
| 7 | fee recipient | yes | | `8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3` (`InvalidFeeRecipient`, 6022) |
| 8 | Token-2022 program | | | `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` |
| 9 | Associated Token program | | | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` |
| 10 | System program | | | `11111111111111111111111111111111` |

No remaining account. A sell creates no account, so it costs only the network fee.

## What it does

1. Checks the platform is not paused (`PlatformPaused`, 6011) and the coin has not graduated
   (`AlreadyGraduated` 6007, `AlreadyMigrated` 6008).
2. Prices the sell ([formulas](../BONDING_CURVE.md#how-a-sell-is-priced)):

   ```
   sol_out      = vS − (vS × vT) / (vT + token_amount)
   fee          = sol_out × 150 / 10000
   creator_fee  = sol_out × 50 / 10000
   platform_fee = fee − creator_fee
   to_seller    = sol_out − fee                       (checked against min_sol_out)
   ```

3. Moves the tokens from the seller to the trading vault (`transfer_checked`, signed by the
   seller).
4. Pays `to_seller` to the seller, `creator_fee` to the creator and `platform_fee` to the fee
   recipient, all from the bonding curve's SOL. The curve always keeps its own rent
   (`InsufficientFunds`, 6017, otherwise).
5. Updates the reserves and emits [`SellEvent`](../EVENTS.md#sellevent).

If the seller's wallet holds fewer tokens than `token_amount`, the token transfer fails with
the Token-2022 error `0x1` (insufficient funds).

## Compute units

Measured on mainnet: **28,225** compute units for a sell. Likememe sets a limit of
**120,000**.

## Code

[examples/trade.mjs](../../examples/trade.mjs):

```bash
node trade.mjs quote <MINT> --sell 1000000
node trade.mjs sell <MINT> all --owner <WALLET>          # simulate selling every free token
node trade.mjs sell <MINT> 1000000 --keypair ./id.json   # send
```

The instruction it builds:

```ts
const keys = [
  { pubkey: seller, isSigner: true, isWritable: true },
  { pubkey: curveState.creator, isSigner: false, isWritable: true },
  { pubkey: pda([Buffer.from('config')]), isSigner: false, isWritable: false },
  { pubkey: curve, isSigner: false, isWritable: true },
  { pubkey: mint, isSigner: false, isWritable: false },
  { pubkey: getAssociatedTokenAddressSync(mint, curve, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
  { pubkey: getAssociatedTokenAddressSync(mint, seller, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
  { pubkey: FEE_RECIPIENT, isSigner: false, isWritable: true },
  { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
  { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
];
const data = Buffer.concat([Buffer.from([51, 230, 133, 164, 1, 127, 131, 173]), u64(tokenAmount), u64(minSolOut)]);
```
