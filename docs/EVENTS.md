# Events

The program emits Anchor events. Each one is a `Program data: <base64>` log line written by
the program `Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like`; the bytes start with the 8-byte
discriminator `sha256("event:<EventName>")[0..8]`, followed by the fields in Borsh, in the
order below. [examples/decode-events.mjs](../examples/decode-events.mjs) decodes them from a
transaction signature.

SOL amounts are in lamports (10^9 per SOL), token amounts in base units (10^6 per token),
times in unix seconds.

| Event | Discriminator | Hex |
| --- | --- | --- |
| TokenCreated | `[236,19,41,255,130,78,147,172]` | `ec1329ff824e93ac` |
| BuyEvent | `[103,244,82,31,44,245,119,119]` | `67f4521f2cf57777` |
| SellEvent | `[62,47,55,10,165,3,220,42]` | `3e2f370aa503dc2a` |
| ClaimEvent | `[93,15,70,170,48,140,212,219]` | `5d0f46aa308cd4db` |
| GraduationReached | `[221,73,227,216,30,135,91,67]` | `dd49e3d81e875b43` |
| JupiterLockCreated | `[37,192,158,210,98,62,114,226]` | `25c09ed2623e72e2` |
| Graduated | `[51,241,66,50,140,245,156,192]` | `33f142328cf59cc0` |
| LiquidityLocked | `[150,201,204,183,217,13,119,185]` | `96c9ccb7d90d77b9` |

## BuyEvent

| Field | Type | Meaning |
| --- | --- | --- |
| buyer | Pubkey | |
| mint | Pubkey | |
| sol_amount | u64 | lamports charged, **fee included** |
| tokens_received | u64 | the whole buy (immediate + locked) |
| immediate_tokens | u64 | sent to the buyer's wallet now (10%) |
| locked_tokens | u64 | put in the buyer's Jupiter Lock escrow (90%) |
| fee | u64 | lamports, platform + creator |
| timestamp | i64 | |

## SellEvent

| Field | Type | Meaning |
| --- | --- | --- |
| seller | Pubkey | |
| mint | Pubkey | |
| token_amount | u64 | tokens sold |
| sol_received | u64 | lamports paid to the seller, **after** the fee |
| fee | u64 | lamports, platform + creator |
| timestamp | i64 | |

## Volume and price

| | Buy | Sell |
| --- | --- | --- |
| SOL volume | `sol_amount` | `sol_received + fee` |
| Tokens | `tokens_received` | `token_amount` |
| Average price (SOL per token) | `((sol_amount − fee) / 1e9) / (tokens_received / 1e6)` | `((sol_received + fee) / 1e9) / (token_amount / 1e6)` |

The spot price after a trade comes from the coin's `BondingCurve` account (see
[Bonding curve](BONDING_CURVE.md#reserves-and-price)). It can also be rebuilt from events:
start from the reserves in `TokenCreated` (30 SOL and 1,073,000,000 tokens for every coin),
then for each trade in order

```
buy:   virtual_sol += sol_amount − fee        virtual_token −= tokens_received
sell:  virtual_sol −= sol_received + fee      virtual_token += token_amount
price = (virtual_sol / 1e9) / (virtual_token / 1e6)
```

Holders: after a buy only `immediate_tokens` are in the buyer's wallet. The `locked_tokens`
stay in the coin's trading vault until they are claimed (see `ClaimEvent`).

## TokenCreated

| Field | Type |
| --- | --- |
| mint | Pubkey |
| creator | Pubkey |
| token_index | u64 |
| name | string |
| symbol | string |
| uri | string (JSON metadata: name, symbol, description, image) |
| twitter | Option&lt;string&gt; |
| telegram | Option&lt;string&gt; |
| website | Option&lt;string&gt; |
| virtual_token | u64 (starting `virtual_token_reserves`) |
| virtual_sol | u64 (starting `virtual_sol_reserves`) |
| timestamp | i64 |

A coin's creation and its creator's first buy are usually in the **same transaction**:
`TokenCreated`, then `BuyEvent`.

## GraduationReached

| Field | Type | Meaning |
| --- | --- | --- |
| mint | Pubkey | |
| sol_collected | u64 | `real_sol_reserves` of the curve at that moment |
| tokens_reserved | u64 | the tokens kept for the Raydium pool (206,900,000) |
| timestamp | i64 | |

Emitted by the buy that reaches the threshold, right before its `BuyEvent`. The curve is
complete and trading on it has stopped; the coin's next trades happen on its Raydium CPMM
pool.

## JupiterLockCreated

| Field | Type | Meaning |
| --- | --- | --- |
| buyer | Pubkey | the escrow's creator and recipient |
| mint | Pubkey | |
| escrow | Pubkey | the Jupiter Lock escrow `["escrow", lock_base]` |
| lock_index | u64 | the `lock_index` of the buy |
| amount | u64 | tokens locked (90% of the buy) |
| cliff_time | i64 | when the first seventh opens |
| frequency | i64 | seconds between each of the six later parts (one seventh each) |

Emitted by every `buy`, before its `BuyEvent`. Jupiter Lock also logs its own event for the
escrow.

## Graduated

| Field | Type | Meaning |
| --- | --- | --- |
| mint | Pubkey | |
| pool | Pubkey | the Raydium CPMM pool, `["cpmm_pool", mint]` of the program |
| lp_mint | Pubkey | the pool's LP mint |
| sol_to_pool | u64 | lamports in the pool |
| tokens_to_pool | u64 | tokens in the pool |
| unsold_burned | u64 | tokens the curve did not sell, burned |
| reserve_burned | u64 | reserved tokens the pool did not need, burned |
| platform_fee | u64 | lamports to the platform (0.6 SOL, plus any SOL the reserve could not match) |
| raydium_fee | u64 | Raydium's pool-creation fee |
| lp_amount | u64 | LP tokens minted, all locked by the next step |
| timestamp | i64 | |

Emitted by [`graduate`](instructions/GRADUATE.md). From here on the coin trades on the pool.

## LiquidityLocked

| Field | Type | Meaning |
| --- | --- | --- |
| mint | Pubkey | |
| pool | Pubkey | |
| lp_amount | u64 | all the LP tokens locked |
| creator_lp | u64 | locked with the creator's Fee Key |
| platform_lp | u64 | locked with the platform's Fee Key |
| creator_fee_key | Pubkey | the creator's Fee Key mint, `["fee_key", mint, 0]` |
| platform_fee_key | Pubkey | the platform's Fee Key mint, `["fee_key", mint, 1]` |
| rent_left_to_platform | u64 | what the 0.1 SOL rent budget did not use |
| timestamp | i64 | |

Emitted by [`lock_graduated_liquidity`](instructions/LOCK_GRADUATED_LIQUIDITY.md), which also
closes the bonding curve.

## ClaimEvent

| Field | Type | Meaning |
| --- | --- | --- |
| owner | Pubkey | the wallet that bought |
| mint | Pubkey | |
| amount | u64 | tokens released by this claim |
| days_claimed | u64 | how many parts of the lock are open (1 to 7) |
| timestamp | i64 | |
| fully_claimed | bool | `true` when the lock is now empty and closed |

Locked tokens of a `TokenLock` (a lock made before 17 December 2026) released to their
owner. This is not a trade: those tokens were counted in the `BuyEvent.tokens_received` of
the original buy. Claims of later locks happen in Jupiter Lock, which logs its own event.

## Example

The creation of LIKEMEME, transaction
`2J5LZSj3f1VppC3NLsCnp3enmR7FwqcKwysrXMLExoszujVHMGg6rQWRSXS6Qp9s91EKLBrruNryMJsht5KjUUtS`,
holds two events. Decoded:

```json
{
  "event": "TokenCreated",
  "mint": "ARZvSZxqA4tAwojF3bWJRxSzBAVqU4W2AQ3Zuz358MLK",
  "creator": "A9tT9Ly69avGfkDwo9MmjqHn7W6kddRC2g2FTe8pEpt8",
  "token_index": 1,
  "name": "LikeMeme",
  "symbol": "LIKEMEME",
  "uri": "https://gateway.pinata.cloud/ipfs/QmQKZt21Z5tHvf8Aqn1zW5F3tj38twFUYZfRMoSW8MAmVm",
  "twitter": "https://x.com/likelamm",
  "telegram": null,
  "website": "https://likememe.fun",
  "virtual_token": 1073000000000000,
  "virtual_sol": 30000000000,
  "timestamp": 1797908024
}
```

```json
{
  "event": "BuyEvent",
  "buyer": "A9tT9Ly69avGfkDwo9MmjqHn7W6kddRC2g2FTe8pEpt8",
  "mint": "ARZvSZxqA4tAwojF3bWJRxSzBAVqU4W2AQ3Zuz358MLK",
  "sol_amount": 80000000,
  "tokens_received": 2811029695334,
  "immediate_tokens": 281102969533,
  "locked_tokens": 2529926725801,
  "fee": 1200000,
  "timestamp": 1797908024
}
```

The buy: 0.08 SOL charged, of which 0.0012 SOL fee; 2,811,029.70 tokens bought at an average
of `0.0788 / 2811029.695334` ≈ 2.803 × 10⁻⁸ SOL per token.
