# FAQ

## Availability

**Where is Likememe not available?**
In Algeria, Bangladesh, China, Cuba, Iran, Kuwait, Nepal, North Korea, Turkey (Türkiye), the
United States (with Puerto Rico, Guam, the U.S. Virgin Islands, American Samoa, the Northern
Mariana Islands and the U.S. Minor Outlying Islands) and Vietnam, and in the Crimea (with
Sevastopol), Donetsk and Luhansk regions of Ukraine. It must not be used from there, through
the website, the app, or a bot or script that calls the program. See
[Where Likememe is available](AVAILABILITY.md).

**Can I use a VPN?**
Not to get around this restriction. Hiding where you are with a VPN, a proxy or any other
tool breaks the Terms of Service and may break the laws of your country; you alone bear the
consequences.

## Buying, selling, locks

**I bought tokens but only got 10% of them. Where is the rest?**
Every buy on a Likememe bonding curve, from any app or bot, sends 10% of the tokens to the
buyer at once and locks 90% for that same buyer. One seventh of the locked part opens 3 days
after the buy, then one more each day: all of it after 9 days. Claim it at
https://likememe.fun/claim with the wallet that bought. See [Locks and claiming](LOCKS_AND_CLAIMS.md).

**Why can't I sell everything I bought?**
Only tokens in your wallet can be sold. Locked tokens must be claimed first, as they open.

**Can I buy more than 1 SOL?**
Not in one buy: `sol_amount` is at most 1 SOL, fee included, for every wallet, the creator
too (`ExceedsMaxBuy`, 6005). A wallet can send several buys. Each one makes its own lock,
with no limit on their number.

**Can I buy an exact number of tokens?**
There is no instruction for it, but you can compute the SOL needed:
[Buying an exact number of tokens](instructions/BUY.md#buying-an-exact-number-of-tokens).

**What happens to my locked tokens when the coin graduates?**
Nothing: they keep opening on the same schedule and are claimed the same way.

**Can anyone else claim my locked tokens?**
No. Only the wallet that bought can sign the claim, and the tokens can only go to that
wallet. Nobody else can move them, the Likememe team included.

## Integrating

**How do I get a coin's bonding curve from its mint?**
The mint's `MetadataPointer` authority is the bonding curve. Or use `getProgramAccounts` on
the program with the mint at offset 8. [examples/trade.mjs](../examples/trade.mjs) reads it
from the mint. See [Program reference](PROGRAM.md#from-a-mint-to-its-bonding-curve).

**How do I get the price and market cap?**
From the `BondingCurve` account:
`price = (virtual_sol_reserves / 1e9) / (virtual_token_reserves / 1e6)` SOL per token, and
market cap = price × 1,000,000,000. For USD, multiply by the SOL price from any source.
See [Bonding curve](BONDING_CURVE.md#reserves-and-price).

**How do I follow trades in real time?**
Subscribe to the program's logs (`logsSubscribe` with the program address) and decode the
`BuyEvent` / `SellEvent` lines. See [Events](EVENTS.md).

**Which token program do the coins use?**
Token-2022 (`TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb`). Derive associated token
accounts with that program id, not the classic one.

**Where is the IDL?**
On chain (the program's Anchor IDL account `7VyexTTwC6n4smSudNgZFwobmiVLHxhN1CcGDZuFxHyW`)
and in [idl/](../idl/), as JSON and as a TypeScript type for Anchor clients.

## Compute units and priority fees

**What compute unit limit should I set?**

| Transaction | Measured on mainnet | Likememe's limit |
| --- | --- | --- |
| `buy` | about 140,000 | 400,000 |
| `sell` | 28,225 | 120,000 |
| `create` alone | 136,648 | 300,000 |
| `create` + first `buy` | 211,397 | 400,000 |
| `claim_unlocked` | | 400,000 |
| `graduate` | | 600,000 |
| `lock_graduated_liquidity` | | 800,000 |

A limit close to what is used makes a transaction cheaper and easier to land. Add the
compute units of anything else in the same transaction.

**What priority fee?**
Your choice. The examples default to 100,000 micro-lamports per compute unit (0.00004 SOL
for a 400,000 limit). Raise it when the network is busy.

## Scanners and safety

**Why do token scanners show one holder with most of the supply?**
Before graduation, two accounts of the coin hold tokens that are not anybody's:
the **trading vault** (owned by the bonding curve) holds the tokens the curve has not sold
yet plus every locked token, and the **reserve vault** holds the 206,900,000 tokens kept for
the Raydium pool. Only the program can move them: to buyers, to sellers, to lock owners, and
to the Raydium pool at graduation. A scanner that does not know the program counts them as
holders.

**Can the creator or anyone mint more tokens, freeze accounts or change the name?**
No. The mint authority is revoked when the coin is created, there is no freeze authority,
and the metadata's update authority is set to none.

**Can the liquidity be pulled after graduation?**
No. All of the Raydium pool's LP tokens are locked permanently with Raydium Burn & Earn. The
Fee Keys only collect trading fees. See [Graduation](GRADUATION.md).

## Errors

The program's own errors are listed in the [program reference](PROGRAM.md#errors). Others you
may see:

| Message | Meaning |
| --- | --- |
| `custom program error: 0x1` from the System program | not enough SOL for the amount, the rent and the fees |
| `custom program error: 0x1` from Token-2022 | not enough tokens in the wallet (locked tokens do not count) |
| `AccountNotInitialized` (3012) on a sell | the seller has no token account for this coin |
| `ConstraintSeeds` (2006) | a derived address is wrong: check the curve's creator and `token_index`, and the order of the accounts |
| `InvalidProgramId` (3008) or `ConstraintAssociated` (2009) | the classic token program, or a token account derived with it, where Token-2022 is expected |
| `InvalidTokenIndex` (6019) on create | another coin was created first: read `total_tokens_created` again and resend |
| `SlippageExceeded` (6006) | the price moved past your minimum: quote again |
| `AlreadyGraduated` (6007) | the coin is on Raydium now |
