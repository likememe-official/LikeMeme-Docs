# Graduation

When a coin's bonding curve has collected **85 SOL**, the coin graduates: trading on the
curve stops and the coin moves to a **Raydium CPMM** pool whose liquidity is locked forever.
The program does the move itself, in two instructions that anyone may send. This page
explains how to detect it, what moves where, and how to find the pool.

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

## 2. The program moves the liquidity to Raydium

Two instructions finish the graduation. **Anyone may send them**, and no wallet ever holds
the coin's SOL or tokens on the way: the program checks every account and moves everything
itself. Likememe's servers send both automatically, normally within seconds of the
completing buy; if they did not, any wallet could, paying only the network fees.

**[`graduate`](instructions/GRADUATE.md)** creates the pool:

1. It takes the curve's SOL (everything above the curve account's rent) and splits it:
   - **0.6 SOL** to the platform ([fees](FEES.md#graduation));
   - Raydium's pool-creation fee, read from the AmmConfig (0.15 SOL today). If Raydium has
     turned pool creation off (`RaydiumPoolCreationOff`, 6035) or asks more than 0.5 SOL
     (`RaydiumPoolFeeTooHigh`, 6036), `graduate` stops;
   - a rent budget of 0.1 SOL for the pool's accounts and the two Fee Keys (what is left of
     it goes to the platform at the next step);
   - the rest is the pool's SOL side. It must be at least 0.5 SOL (`GraduationTooSmall`, 6033).
2. It **burns the tokens the curve did not sell**, then takes from the reserve vault
   `pool SOL × virtual_token_reserves / virtual_sol_reserves` tokens, so the pool opens
   **at the curve's last price**, and burns the rest of the reserve. If the reserve holds
   fewer tokens, the pool gets less SOL instead and that SOL goes to the platform.
3. It opens the Raydium CPMM pool (WSOL / coin, AmmConfig
   `D4FPEruKEHrG5TenZ2mpDGEfu1iUvTiqBxvpU8HLBvC2`, 0.25% fee) at the address
   `["cpmm_pool", mint]` of the Likememe program, with `["graduator", mint]` as its creator.
   Only the Likememe program can sign for these two addresses, so nobody can take the pool's
   address first.
4. It sets `migrated = true` on the curve and emits [`Graduated`](EVENTS.md#graduated).

**[`lock_graduated_liquidity`](instructions/LOCK_GRADUATED_LIQUIDITY.md)** then locks the
liquidity:

1. It locks **all** the pool's LP tokens forever with Raydium Burn & Earn
   (`LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE`), in two equal parts. The Fee Key NFT of one
   part goes to the coin's creator, the other to the platform
   ([fees after graduation](FEES.md#after-graduation-raydium)). Nobody can withdraw the liquidity.
2. It closes the `BondingCurve` account and sends what is left of the rent budget to the
   platform, then emits [`LiquidityLocked`](EVENTS.md#liquiditylocked).

Pausing the platform also stops both steps (`PlatformPaused`, 6011). If Raydium ever stopped
accepting pools from this program, a graduation would wait for a program upgrade.

Tokens still locked for buyers are **not** touched. Locks made since 17 December 2026 are
Jupiter Lock escrows of their buyers; earlier locks stay in the trading vault. Both keep
opening on their schedule and are claimed as before ([locks and claiming](LOCKS_AND_CLAIMS.md)).

## 3. Finding the pool

The pool's address comes from the mint alone:

```ts
const PROGRAM_ID = new PublicKey('Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like');
const [pool] = PublicKey.findProgramAddressSync([Buffer.from('cpmm_pool'), mint.toBuffer()], PROGRAM_ID);
// The coin has graduated when this account exists and is owned by Raydium CPMM
// (CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C).
```

The `Graduated` event names it too. Raydium's API also lists it:
`https://api-v3.raydium.io/pools/info/mint?mint1=<MINT>&poolType=all&poolSortField=default&sortType=desc&pageSize=10&page=1`

**Which pool is Likememe's.** Anyone can open another Raydium pool for the same coin.
Likememe's is the one at `["cpmm_pool", mint]`, whose liquidity is locked in Burn & Earn.

## For indexers

- Between `graduate` and `lock_graduated_liquidity` the curve shows `complete = true` and
  `migrated = true`. After the lock it is closed: keep the last state you saw.
- Before graduation, price and volume come from the curve ([Events](EVENTS.md)); after it,
  from the Raydium pool, which DEX screeners and aggregators already index.
- Token holders: until the coin graduates, the trading vault (owned by the bonding curve)
  holds the unsold tokens, and the reserve vault holds 206,900,000. Tokens locked for buyers
  sit in the token accounts of their Jupiter Lock escrows (owned by the escrow PDAs), except
  locks made before 17 December 2026, which are in the trading vault.

## For traders and bots

- A `buy` or `sell` on a complete curve fails with `AlreadyGraduated` (6007): watch
  `complete` on the curve, or the `GraduationReached` event, and switch to the pool.
- Between `complete` and the pool's opening there is a short moment with no market.
- After graduation there is no 1 SOL limit and no lock: those rules belong to the bonding
  curve. The pool trades like any Raydium CPMM pool, directly or through an aggregator.
