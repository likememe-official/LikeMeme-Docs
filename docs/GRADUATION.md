# Graduation

When a coin's bonding curve has collected **85 SOL**, the coin graduates: trading on the
curve stops and the coin moves to a **Raydium CPMM** pool whose liquidity is locked forever.
This page explains how to detect it, what moves where, and how to find the pool.

## 1. The curve completes

After every `buy` the program checks:

```
real_sol_reserves ≥ graduation_sol_threshold   (85000000000, from the ["params"] account)
or real_token_reserves == 0
```

When either is true, in that same buy:

- `complete` becomes `true` on the `BondingCurve` account;
- the program emits `GraduationReached` (`mint`, `sol_collected`, `tokens_reserved`,
  `timestamp`; [layout](EVENTS.md));
- from then on `buy` and `sell` fail with `AlreadyGraduated` (6007).

The last buy before graduation is filled only up to the tokens the curve still holds, and
the buyer pays only for those ([details](BONDING_CURVE.md#how-a-buy-is-priced)).

## 2. The liquidity moves to Raydium

Likememe's off-chain service creates the Raydium pool, normally within seconds of
graduation. Only the platform can start this step; the program does not open the pool by
itself.

1. The program releases the curve's SOL and the reserve vault's 206,900,000 tokens to
   Likememe's off-chain service, **burns the tokens the curve did not sell**, sets
   `migrated = true` and closes the `BondingCurve` account. The program emits
   `MigrationWithdrawEvent` (layout in the IDL).
2. 0.6 SOL goes to the platform ([fees](FEES.md#graduation)); the rest, minus the cost of
   opening the pool, becomes the pool's SOL side.
3. The service opens a Raydium CPMM pool (WSOL / coin, AmmConfig
   `D4FPEruKEHrG5TenZ2mpDGEfu1iUvTiqBxvpU8HLBvC2`, 0.25% fee) **at the curve's last price**:
   the pool gets `sol × virtual_token_reserves / virtual_sol_reserves` tokens. Reserved
   tokens beyond that are burned, so the price does not jump at graduation.
4. The service locks all the pool's LP tokens with Raydium Burn & Earn
   (`LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE`) in two equal parts. The Fee Key NFT of one
   part goes to the coin's creator, the other to the platform ([fees after graduation](FEES.md#after-graduation-raydium)).
   Nobody can withdraw the liquidity.

Tokens still locked for buyers are **not** touched: they stay in the trading vault and keep
opening on their schedule. They are claimed with the same [`claim_unlocked`](instructions/CLAIM_UNLOCKED.md)
as before.

## 3. Finding the pool

The pool account is **not** the CPMM program-derived address
`["pool", amm_config, token_0, token_1]`: Likememe opens it at a new address, so that nobody
can block a graduation by creating that address first. Find it by its mints instead.

**From the chain.** `getProgramAccounts` on Raydium CPMM (`CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C`),
`dataSize` 637, with the coin's mint at offset 168 (`token_0_mint`) **or** at offset 200
(`token_1_mint`): the two mints are sorted by their bytes, so the coin can be either.

```ts
const CPMM = new PublicKey('CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C');
const find = (offset: number) => connection.getProgramAccounts(CPMM, {
  filters: [{ dataSize: 637 }, { memcmp: { offset, bytes: mint.toBase58() } }],
});
const pools = [...await find(168), ...await find(200)];
```

**From Raydium's API.**
`https://api-v3.raydium.io/pools/info/mint?mint1=<MINT>&poolType=all&poolSortField=default&sortType=desc&pageSize=10&page=1`

**Which pool is Likememe's.** Anyone can open another Raydium pool for the same coin.
Likememe's is the one whose liquidity is locked in Burn & Earn: `getProgramAccounts` on
`LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE` with the pool address at offset 64 returns its
two locked-liquidity records. In practice it is also the pool with all the liquidity.

## For indexers

- The `BondingCurve` account is closed after the move: keep the last state you saw
  (`complete = true`, reserves at graduation).
- Before graduation, price and volume come from the curve ([Events](EVENTS.md)); after it,
  from the Raydium pool, which DEX screeners and aggregators already index.
- Token holders: until the coin graduates, the trading vault (owned by the bonding curve)
  holds the unsold tokens and every locked token, and the reserve vault holds 206,900,000.
  After graduation the trading vault holds only tokens still locked for buyers.

## For traders and bots

- A `buy` or `sell` on a complete curve fails with `AlreadyGraduated` (6007): watch
  `complete` on the curve, or the `GraduationReached` event, and switch to the pool.
- Between `complete` and the pool's opening there is a short moment with no market.
- After graduation there is no 1 SOL limit and no lock: those rules belong to the bonding
  curve. The pool trades like any Raydium CPMM pool, directly or through an aggregator.
