# Fees

Every fee in one place: what is charged, when, and who receives it. SOL amounts are in
lamports (1 SOL = 10^9). The platform's fees all go to one fixed address, the
`fee_recipient` of the global config:

**`8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3`**

`create`, `buy` and `sell` refuse any other account in that position
(`InvalidFeeRecipient`, 6022). There is no rotation between several recipients.

## Summary

| When | Fee | Platform | Creator |
| --- | --- | --- | --- |
| Creating a coin | 0.08 SOL, once | 0.08 SOL | |
| Buying on the bonding curve | 1.5% of the SOL paid in | 1% | 0.5% |
| Selling on the bonding curve | 1.5% of the SOL paid out | 1% | 0.5% |
| Graduation | 0.6 SOL, once, from the SOL the curve collected | 0.6 SOL | |
| Trading on Raydium after graduation | Raydium's pool fee, 0.25% | half of the liquidity providers' share | half of the liquidity providers' share |

The rate is the same for every coin, every trade size and every market cap.

## On the bonding curve

### Buy

```
fee          = sol_amount × 150 / 10000
creator_fee  = fee × 50 / 150
platform_fee = fee − creator_fee
sol_to_curve = sol_amount − fee
```

The fee is taken from the SOL the buyer pays in. On the last buy before graduation the buyer
is charged only for the tokens that were left, and the fee is taken only on that amount.

### Sell

```
sol_out      = the curve's price for token_amount
fee          = sol_out × 150 / 10000
creator_fee  = sol_out × 50 / 10000
platform_fee = fee − creator_fee
to_seller    = sol_out − fee
```

The fee is taken from the SOL paid out. All divisions round down.

### The creator's share

The creator's 0.5% is paid **straight to the creator's wallet in the same transaction** as
the trade. There is nothing to collect and nothing to set up: the creator is the `creator`
recorded on the coin's bonding curve, and `buy` and `sell` refuse any other account there
(`InvalidCreator`, 6025).

One exception: if the creator's wallet would still hold less than Solana's rent-exempt
minimum after receiving its part (0.00089088 SOL for a plain wallet), that part goes to the
platform instead. A wallet below that minimum cannot receive a small transfer, so without
this rule a creator could make small trades on their own coin fail by emptying their wallet.

`BuyEvent.fee` and `SellEvent.fee` give the whole fee (platform + creator).

## Creation

`create` charges **0.08 SOL** to the creator for the platform, plus the rent of the accounts
it creates (about 0.011 SOL, see [`create`](instructions/CREATE.md#what-it-costs-the-creator)).

## Graduation

When a coin graduates, **0.6 SOL** of the SOL the curve collected goes to the platform. The
rest, minus Raydium's pool-creation fee (0.15 SOL today) and a 0.1 SOL budget for the rent of
the pool's accounts (what it does not use also goes to the platform), goes into the Raydium
pool with the matching amount of reserved tokens. The program does all of this itself; the
wallet that sends the two graduation steps pays only their network fees.
See [Graduation](GRADUATION.md).

Nobody pays anything extra at graduation: neither the creator nor the holders.

## After graduation: Raydium

A graduated coin trades on its Raydium CPMM pool, which uses Raydium's 0.25% fee tier
(AmmConfig `D4FPEruKEHrG5TenZ2mpDGEfu1iUvTiqBxvpU8HLBvC2`):

- 0.25% of every trade is charged by Raydium;
- 16% of that goes to Raydium (12% protocol, 4% fund);
- 84% (about 0.21% of the volume) goes to the pool's liquidity.

The pool's liquidity is locked permanently with Raydium Burn & Earn in two equal parts, each
with its own **Fee Key** NFT:

- one Fee Key goes to the **coin's creator**: half of the liquidity's fees, about **0.105%**
  of the volume, for as long as the coin trades;
- the other goes to the platform.

The holder of a Fee Key collects its fees whenever they like. The liquidity itself never
moves. See [Collecting the creator's Raydium fees](instructions/COLLECT_CREATOR_FEE.md).

A trade on a graduated coin placed through likememe.fun also pays Likememe 1% of the trade's
SOL to the same fee recipient, on top of Raydium's fee. Trading the pool directly, or through
an aggregator, does not.

## Network costs

Not fees of Likememe, but paid by the user:

| | SOL | Comes back? |
| --- | --- | --- |
| Lock escrow and its token account (Jupiter Lock), one per buy | 0.00185915 | yes, when the lock is closed after its last claim |
| Token account for the coin, if the wallet has none | 0.00076735 | only if the wallet closes it |
| Solana network fee and priority fee | set by the sender | no |
