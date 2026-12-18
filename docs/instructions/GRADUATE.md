# `graduate`

The first of the two steps that move a complete curve to Raydium
([graduation](../GRADUATION.md)): it opens the coin's Raydium CPMM pool with the curve's SOL
and reserved tokens. **Anyone may send it**; no account signs except the transaction's fee
payer, who pays only the network fee. The new accounts' rent comes from the curve's SOL.

Likememe's servers send it automatically, normally within seconds of the completing buy.

## Instruction data (8 bytes)

| Offset | Field | Type | Value |
| --- | --- | --- | --- |
| 0 | discriminator | `[u8; 8]` | `[45,235,225,181,17,218,64,130]` (`sha256("global:graduate")[0..8]`) |

## Accounts

"Likememe" is `Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like`, "CPMM" is Raydium CPMM
`CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C`.

| # | Account | Writable | Address |
| --- | --- | --- | --- |
| 0 | global config | | `["config"]` of Likememe |
| 1 | bonding curve | yes | `["curve", creator, token_index (u64 LE)]` of Likememe |
| 2 | mint | yes | the coin |
| 3 | reserve vault | yes | `["dex_vault", mint]` of Likememe |
| 4 | trading vault | yes | Token-2022 associated token account of (mint, bonding curve) |
| 5 | fee recipient | yes | `8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3` (the global config's) |
| 6 | graduator | yes | `["graduator", mint]` of Likememe |
| 7 | graduator WSOL account | yes | SPL Token associated token account of (WSOL, graduator) |
| 8 | graduator token account | yes | Token-2022 associated token account of (mint, graduator) |
| 9 | graduator LP account | yes | SPL Token associated token account of (LP mint, graduator) |
| 10 | WSOL mint | | `So11111111111111111111111111111111111111112` |
| 11 | Raydium CPMM program | | `CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C` |
| 12 | AmmConfig | | `D4FPEruKEHrG5TenZ2mpDGEfu1iUvTiqBxvpU8HLBvC2` (0.25% fee) |
| 13 | CPMM authority | | `["vault_and_lp_mint_auth_seed"]` of CPMM |
| 14 | pool | yes | `["cpmm_pool", mint]` of **Likememe** |
| 15 | LP mint | yes | `["pool_lp_mint", pool]` of CPMM |
| 16 | token 0 vault | yes | `["pool_vault", pool, token_0_mint]` of CPMM |
| 17 | token 1 vault | yes | `["pool_vault", pool, token_1_mint]` of CPMM |
| 18 | pool-creation fee receiver | yes | `DNXgeM9EiiaAbaWvwjHj9fQQLAX5ZsfHyvmYUNRAdNC8` |
| 19 | observation | yes | `["observation", pool]` of CPMM |
| 20 | SPL Token program | | `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA` |
| 21 | Token-2022 program | | `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` |
| 22 | Associated Token program | | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` |
| 23 | System program | | `11111111111111111111111111111111` |
| 24 | Rent sysvar | | `SysvarRent111111111111111111111111111111111` |

Token 0 and token 1 are WSOL and the coin, sorted by their bytes (CPMM's rule). Any other
Raydium account fails with `InvalidRaydiumAccount` (6034).

## What it does

1. Checks the platform is not paused (`PlatformPaused`, 6011), the curve is `complete`
   (`NotGraduatedYet`, 6015) and not yet `migrated` (`AlreadyMigrated`, 6008).
2. Reads Raydium's pool-creation fee from the AmmConfig: it must be on
   (`RaydiumPoolCreationOff`, 6035) and at most 0.5 SOL (`RaydiumPoolFeeTooHigh`, 6036).
3. Splits the curve's SOL (all of it above the curve account's rent): 0.6 SOL to the fee
   recipient, the pool fee and a 0.1 SOL rent budget to the graduator, the rest for the pool,
   at least 0.5 SOL (`GraduationTooSmall`, 6033).
4. Burns the unsold tokens, puts `pool SOL × virtual_token_reserves / virtual_sol_reserves`
   reserved tokens in the pool (the curve's last price) and burns the rest of the reserve.
5. Opens the CPMM pool, the graduator as its creator, and sets `migrated = true`.
6. Emits [`Graduated`](../EVENTS.md#graduated) with the pool, the amounts and the LP minted.

Next: [`lock_graduated_liquidity`](LOCK_GRADUATED_LIQUIDITY.md).

## Compute units

Likememe sends it with a limit of 600,000.
