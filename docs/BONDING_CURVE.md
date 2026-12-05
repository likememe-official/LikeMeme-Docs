# Bonding curve

SOL amounts are in lamports (1 SOL = 10^9), token amounts in base units (1 token = 10^6).
Every number below is what the deployed program uses on mainnet.

## Supply

| | Tokens | Base units |
| --- | --- | --- |
| Total supply (fixed) | 1,000,000,000 | `1000000000000000` |
| Sold on the bonding curve | 793,100,000 | `793100000000000` |
| Kept for the Raydium pool | 206,900,000 | `206900000000000` |

The whole supply is minted when the coin is created (the curve's part into the curve's
trading vault, the rest into a reserve vault of the curve), then the mint authority is
revoked. There is no freeze authority.

## Reserves and price

The curve is based on Uniswap V2 (`x · y = k`) and uses virtual SOL and token reserves,
so a coin has liquidity from its first second without anyone seeding a pool. Every new coin
starts with:

| Field | Start value | |
| --- | --- | --- |
| `virtual_token_reserves` | `1073000000000000` | 1,073,000,000 tokens |
| `virtual_sol_reserves` | `30000000000` | 30 SOL |
| `real_token_reserves` | `793100000000000` | 793,100,000 tokens (what the curve can sell) |
| `real_sol_reserves` | `0` | SOL actually collected |
| `total_supply` | `1000000000000000` | |

The spot price and the market cap at any moment, from the coin's `BondingCurve` account:

```
price (SOL per token) = (virtual_sol_reserves / 1e9) / (virtual_token_reserves / 1e6)
market cap (SOL)      = price × 1,000,000,000
progress              = real_sol_reserves / 85 SOL
```

A new coin starts at about **2.796 × 10⁻⁸ SOL per token**, a market cap of about
**27.96 SOL**.

### How a buy is priced

```
fee          = sol_amount × 150 / 10000                         (integer division)
sol_to_curve = sol_amount − fee
tokens_out   = vT − (vS × vT) / (vS + sol_to_curve)              (128-bit integers, rounded down)
```

where `vS` / `vT` are the virtual SOL / token reserves before the buy. Then
`virtual_sol_reserves` and `real_sol_reserves` grow by `sol_to_curve`, and
`virtual_token_reserves` and `real_token_reserves` shrink by `tokens_out`.

`sol_amount` is what the buyer offers, fee included. `min_tokens_out` is compared with
`tokens_out`, the whole buy (the locked part included).

**Last buy before graduation.** If `tokens_out` would be more than `real_token_reserves`, the
buyer gets exactly the tokens that are left and is charged only for them, fee included; the
rest of the SOL stays in the buyer's wallet. `BuyEvent.sol_amount` is then what was charged,
not what was offered.

### How a sell is priced

```
sol_out   = vS − (vS × vT) / (vT + token_amount)
fee       = sol_out × 150 / 10000
to_seller = sol_out − fee                                        (compared with min_sol_out)
```

Then `virtual_sol_reserves` and `real_sol_reserves` shrink by `sol_out`, and
`virtual_token_reserves` and `real_token_reserves` grow by `token_amount`.

### Example: the first buy of LIKEMEME

The creator bought for 0.1 SOL in the coin's creation transaction:

```
fee          = 100000000 × 150 / 10000      = 1500000 lamports (0.0015 SOL)
sol_to_curve = 100000000 − 1500000          = 98500000
tokens_out   = 1073000000000000 − (30000000000 × 1073000000000000) / 30098500000
             = 3511487283420                (3,511,487.28 tokens: 351,148.73 now, 3,160,338.56 locked)
```

The curve then held `virtual_sol_reserves = 30098500000` and
`virtual_token_reserves = 1069488512716580`.

## Fees

| Fee | Amount | Goes to |
| --- | --- | --- |
| Buying or selling on the curve | 1.5% of the trade's SOL (`150` basis points) | 1% to the platform, 0.5% to the coin's creator |
| Creating a coin | 0.08 SOL, once | the platform |
| Graduation | 0.6 SOL, once per coin, taken from the SOL the curve collected | the platform |

On a buy the fee is taken from the SOL paid in; on a sell, from the SOL paid out. The
creator's part is a third of the fee (`50` of the `150` basis points), paid straight to the
creator's wallet in the same transaction. Platform fees go to
`8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3`.

If the creator's wallet holds so little SOL that receiving its part would leave it below
Solana's rent-exempt minimum, that part goes to the platform instead, so a creator can never
make trades fail by emptying their wallet.

## Limits

| Rule | Value | Error |
| --- | --- | --- |
| Max SOL per buy (fee included) | 1 SOL (`1000000000`), for every wallet, the creator included | `ExceedsMaxBuy` (6005) |
| A buy must receive tokens | more than 0 | `ZeroBuy` (6030) |
| Open locks per wallet per coin | 100 | `TooManyLocks` (6013) |

The 1 SOL cap is per buy, not per wallet: a wallet can buy again.

## Graduation

After every buy the program checks whether the curve has collected **85 SOL**
(`real_sol_reserves ≥ 85000000000`, the value in the platform params account) or has sold
all its tokens (`real_token_reserves == 0`). When it has, the coin graduates:

- `complete` becomes `true` on the curve and the `GraduationReached` event is emitted;
- buys and sells on the curve stop (`AlreadyGraduated`, 6007);
- the tokens the curve did not sell are burned;
- the coin's liquidity (the curve's SOL and the 206,900,000 reserved tokens) moves to a
  **Raydium CPMM** pool (`CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C`) and `migrated`
  becomes `true`. Likememe's off-chain service creates the Raydium pool
  ([details](GRADUATION.md#2-the-liquidity-moves-to-raydium)). The pool's liquidity is locked permanently with Raydium Burn & Earn, so
  nobody can pull it. Its fee rewards are shared: half to the coin's creator, half to the
  platform.

From then on the coin trades on Raydium, so DEX screeners and aggregators that support
Raydium CPMM see it with no extra work. The coin's `BondingCurve` account is closed after
the move: an indexer should keep the last state it saw.

Locked tokens are not touched: they keep unlocking on their schedule, and are claimed the
same way before and after graduation.
