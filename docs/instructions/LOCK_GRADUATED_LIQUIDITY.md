# `lock_graduated_liquidity`

The second step of [graduation](../GRADUATION.md), after [`graduate`](GRADUATE.md): it
locks **all** of the new pool's LP tokens forever in Raydium Burn & Earn, half for the coin's
creator and half for the platform, then closes the bonding curve. **Anyone may send it**;
no account signs except the transaction's fee payer.

Likememe's servers send it right after `graduate`.

## Instruction data (8 bytes)

| Offset | Field | Type | Value |
| --- | --- | --- | --- |
| 0 | discriminator | `[u8; 8]` | `[28,54,72,73,35,3,59,238]` (`sha256("global:lock_graduated_liquidity")[0..8]`) |

## Accounts

"Likememe" is `Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like`, "Burn & Earn" is Raydium's
locker `LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE`, "Metaplex" is
`metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s`.

| # | Account | Writable | Address |
| --- | --- | --- | --- |
| 0 | global config | | `["config"]` of Likememe |
| 1 | bonding curve | yes | `["curve", creator, token_index (u64 LE)]` of Likememe |
| 2 | fee recipient | yes | `8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3` |
| 3 | creator | | the coin's creator (receives the creator's Fee Key) |
| 4 | graduator | yes | `["graduator", mint]` of Likememe |
| 5 | pool | | `["cpmm_pool", mint]` of Likememe |
| 6 | LP mint | | the pool's LP mint |
| 7 | graduator LP account | yes | SPL Token associated token account of (LP mint, graduator) |
| 8 | token 0 vault | yes | the pool's |
| 9 | token 1 vault | yes | the pool's |
| 10 | Burn & Earn program | | `LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE` |
| 11 | lock authority | | `["lock_cp_authority_seed"]` of Burn & Earn |
| 12 | locked LP vault | yes | SPL Token associated token account of (LP mint, lock authority) |
| 13 | creator Fee Key mint | yes | `["fee_key", mint, 0]` of Likememe |
| 14 | creator Fee Key account | yes | SPL Token associated token account of (creator Fee Key mint, creator) |
| 15 | creator locked liquidity | yes | `["locked_liquidity", creator Fee Key mint]` of Burn & Earn |
| 16 | creator Fee Key metadata | yes | `["metadata", Metaplex, creator Fee Key mint]` of Metaplex |
| 17 | platform Fee Key mint | yes | `["fee_key", mint, 1]` of Likememe |
| 18 | platform Fee Key account | yes | SPL Token associated token account of (platform Fee Key mint, fee recipient) |
| 19 | platform locked liquidity | yes | `["locked_liquidity", platform Fee Key mint]` of Burn & Earn |
| 20 | platform Fee Key metadata | yes | `["metadata", Metaplex, platform Fee Key mint]` of Metaplex |
| 21 | Metaplex Token Metadata program | | `metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s` |
| 22 | SPL Token program | | `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA` |
| 23 | Associated Token program | | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` |
| 24 | System program | | `11111111111111111111111111111111` |
| 25 | Rent sysvar | | `SysvarRent111111111111111111111111111111111` |

## What it does

1. Checks the platform is not paused (`PlatformPaused`, 6011), the curve is `migrated`
   (`NotGraduatedYet`, 6015) and the pool, LP mint and vaults are the pool's
   (`InvalidRaydiumAccount`, 6034).
2. Locks the graduator's LP tokens with Burn & Earn in two parts: half with a Fee Key NFT
   minted to the coin's creator, the other half with one minted to the fee recipient. At
   least 2 LP tokens are needed (`NothingToLock`, 6037). The liquidity can never be withdrawn;
   each Fee Key collects its half of the pool's liquidity fees
   ([collecting them](COLLECT_CREATOR_FEE.md)).
3. Closes the graduator's LP account and the bonding curve, and sends what is left of the
   rent budget to the fee recipient.
4. Emits [`LiquidityLocked`](../EVENTS.md#liquiditylocked).

## Compute units

Likememe sends it with a limit of 800,000.
