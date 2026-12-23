# Likememe public docs

Reference for the **Likememe** launchpad on Solana: how its coins trade, how to read its
trades, and how buyers claim their locked tokens. It is written for indexers (DEX screeners,
explorers, analytics), trading bots and wallets.

Website: https://likememe.fun · X: https://x.com/likelamm

> **Bought a coin with a bot or another app?** 90% of every buy is locked and released
> over time. To claim it, open **https://likememe.fun/claim** and connect the wallet that
> made the buy. See [Claiming locked tokens](docs/LOCKS_AND_CLAIMS.md).

> **Not available everywhere.** Likememe is not offered in Algeria, Bangladesh, China, Cuba,
> Iran, Kuwait, Nepal, North Korea, Turkey and Vietnam, nor in the Crimea, Donetsk and
> Luhansk regions of Ukraine, including through bots or scripts. Using a VPN to get around
> this is forbidden. See [Where Likememe is available](docs/AVAILABILITY.md).

## Addresses (Solana mainnet)

| What | Address |
| --- | --- |
| Program | `Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like` |
| Anchor IDL account (on chain) | `7VyexTTwC6n4smSudNgZFwobmiVLHxhN1CcGDZuFxHyW` |
| Global config `["config"]` | `XAsGFEzujB3HyHTGufr7rwdcYhmGM4ZB1vtGEHywAU8` |
| Platform params `["params"]` | `GARE6qbv46kF5P5nSftK8UB66x2hLi2X1aT7Rzz8ZqNi` |
| Fee recipient | `8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3` |
| Graduation venue | Raydium CPMM `CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C` |

The program's IDL is published on chain (Solana Explorer shows it under "Program IDL") and
is in this repository, with the wording of a few error messages tidied:
[idl/like_token_platform.json](idl/like_token_platform.json).

## In short

- Every coin is a **Token-2022** mint with 6 decimals and a fixed supply of
  **1,000,000,000**. The mint authority is revoked at creation and there is no freeze
  authority. Name, symbol and URI live on the mint itself (TokenMetadata extension).
- **793,100,000** tokens are sold on a bonding curve; **206,900,000** are kept for the
  Raydium pool.
- The curve is a constant product (`x · y = k`, like Uniswap V2) on virtual reserves.
  Every coin starts with **30 SOL** and **1,073,000,000 tokens** of virtual reserves: a
  price of about 0.000000028 SOL per token, a market cap of about 28 SOL.
- A trade costs **1.5%** of its SOL: 1% to the platform, 0.5% to the coin's creator.
  Creating a coin costs 0.08 SOL.
- One buy can spend at most **1 SOL**. This applies to everyone, the creator included.
- Each buy sends **10%** of the tokens to the buyer's wallet at once and **locks 90%** in
  a Jupiter Lock escrow of the buyer, which nobody can cancel or redirect.
  One seventh of the locked part opens 3 days after the buy, then one more each day
  (all of it after 9 days).
- When the curve holds **85 SOL**, the coin graduates: trading on the curve stops and the
  coin moves to a **Raydium CPMM** pool whose liquidity is locked permanently.
  The program creates the pool and locks its liquidity itself, in two steps anyone may send.
  Locks keep running and stay claimable after graduation.

## Documents

| Document | For |
| --- | --- |
| [Locks and claiming](docs/LOCKS_AND_CLAIMS.md) | The 10% / 90% rule, the unlock schedule, and how to claim |
| [Bonding curve](docs/BONDING_CURVE.md) | Supply, reserves, buy and sell formulas, fees, limits, graduation |
| [Fees](docs/FEES.md) | Every fee, who receives it, the creator's share before and after graduation, rent costs |
| [Graduation](docs/GRADUATION.md) | When a coin graduates, what moves to Raydium, how to find the pool |
| [Program reference](docs/PROGRAM.md) | Addresses and seeds, account state with real examples, instructions, discriminators, errors |
| [Events](docs/EVENTS.md) | Event layouts, discriminators, and how to get price and volume from them |
| [CPI](docs/CPI.md) | Calling `buy`, `sell` and `claim_unlocked` from another program, in Rust |
| [FAQ](docs/FAQ.md) | Common questions, compute unit limits, priority fees, errors |
| [Where Likememe is available](docs/AVAILABILITY.md) | Restricted countries and regions, and the no-VPN rule |

Instructions, one page each (accounts, data, costs, compute units, code):

| Instruction | What it does |
| --- | --- |
| [`create`](docs/instructions/CREATE.md) | Creates a coin, its bonding curve and vaults; the first buy can follow in the same transaction |
| [`buy`](docs/instructions/BUY.md) | Buys with SOL: 10% of the tokens now, 90% locked |
| [`sell`](docs/instructions/SELL.md) | Sells tokens back to the curve for SOL |
| [`claim_unlocked`](docs/instructions/CLAIM_UNLOCKED.md) | Releases the opened parts of a lock made before 17 December 2026 |
| [`graduate`](docs/instructions/GRADUATE.md) | Opens the Raydium pool of a complete curve (anyone may send it) |
| [`lock_graduated_liquidity`](docs/instructions/LOCK_GRADUATED_LIQUIDITY.md) | Locks the new pool's liquidity forever and closes the curve (anyone may send it) |
| [Collect creator fees](docs/instructions/COLLECT_CREATOR_FEE.md) | After graduation: the creator's half of the Raydium liquidity fees, with the Fee Key |

The IDL is in [idl/](idl/) as JSON and as a TypeScript type for Anchor clients.

## Examples

[examples/](examples/) has three small Node.js scripts (Node 18+):

```bash
cd examples
npm install
node trade.mjs quote <MINT> --buy 0.5          # price, market cap, progress, and what 0.5 SOL buys
node trade.mjs buy <MINT> 0.5 --owner <WALLET> # simulate a buy (use --keypair ./id.json to send)
node trade.mjs sell <MINT> all --owner <WALLET># simulate selling every free token
node claim-locks.mjs --owner <WALLET>          # list a wallet's locks and what is claimable
node claim-locks.mjs --keypair ./id.json       # claim everything unlocked
node decode-events.mjs <TRANSACTION_SIGNATURE> # print the program's events in a transaction
```

With `--owner` the scripts only read and simulate; nothing is sent. With `--keypair` they
sign and send. The key file is read locally and never leaves your machine.

## Security

Report a vulnerability through https://likememe.fun/docs/security
(also https://likememe.fun/.well-known/security.txt).

Likememe never asks for a private key or a seed phrase. Nobody from the team will
contact you to "help you claim".

## License

The documents and examples in this repository are released under the [MIT License](LICENSE).
