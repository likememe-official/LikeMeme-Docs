# Locks and claiming

**Bought a Likememe coin with a bot, a script or another app? Your locked tokens are yours,
and you can claim them here:**

### → [likememe.fun/claim](https://likememe.fun/claim) — connect the wallet that bought, then press Claim

The rest of this page explains the rule and the other ways to claim.

---

## The rule

Every buy on a Likememe bonding curve, from any app or bot, is split by the program itself:

- **10%** of the tokens go to the buyer's wallet at once;
- **90%** are locked in a `TokenLock` account that belongs to the buyer, one lock per buy.

The locked part opens on a schedule fixed when the buy happens (current values from the
on-chain params):

| Time after the buy | Claimable |
| --- | --- |
| before 3 days | nothing (`TokensStillLocked`) |
| 3 days | 1/7 of the locked tokens |
| 4 days | 2/7 |
| 5 days | 3/7 |
| 6 days | 4/7 |
| 7 days | 5/7 |
| 8 days | 6/7 |
| 9 days | everything (7/7) |

Each seventh is a "tranche". A claim pays every tranche that is open and not yet claimed,
so you can claim every day or once at the end. The last tranche also gets the few base
units left over by the division.

Only the wallet that bought can claim, and the tokens always go to that wallet. Nobody
else, the Likememe team included, can claim or move them. When the last tranche is claimed,
the lock account closes and its rent (about 0.0018 SOL, paid at the buy) comes back to the
wallet.

Graduation does not change anything: after a coin moves to Raydium, its locks keep opening
on the same schedule and are claimed the same way.

## Option 1 — on the website (easiest)

1. Open **https://likememe.fun/claim** (on a phone: inside the Phantom or Solflare app's
   browser, or tap the wallet in the connect list and choose "Open in app").
2. On your first visit, read and accept the risk notice.
3. Connect **the same wallet that made the buys**:
   - **Phantom** or **Solflare**, or
   - the Google, X or e-mail account you use on Likememe, if you bought on Likememe.
4. The page lists every lock that wallet owns, on every Likememe coin. It reads them straight
   from the blockchain, so buys made by bots, scripts, Telegram bots or other apps all show up.
   Each card shows what is claimable now and a countdown to the next unlock.
5. Press **Claim** and approve in your wallet. The cost is a normal Solana transaction fee.

**If the buys came from a trading bot.** The bot traded from a normal Solana wallet. Open
the bot's wallet settings, export that wallet's private key, and import it into Phantom or
Solflare as a new account (Add account → Import private key). Then connect that account on
https://likememe.fun/claim.

> Import a private key only inside the official Phantom or Solflare app, on your own device.
> Never paste a private key or a seed phrase into a website, a form, a chat or a DM.
> likememe.fun never asks for one, and nobody from Likememe will contact you to help you claim.

## Option 2 — the script in this repository

For a bot operator who keeps the key in a file (the Solana CLI JSON format):

```bash
cd examples
npm install
node claim-locks.mjs --owner <WALLET_ADDRESS>             # see the locks, claim nothing
node claim-locks.mjs --keypair ./bot-wallet.json          # claim all that is open
node claim-locks.mjs --keypair ./bot-wallet.json --mint <MINT>   # one coin only
```

The key file is read locally and is never sent anywhere. Use `--rpc <url>` for your own RPC.
A daily cron of the second command claims each tranche as it opens.

## Option 3 — build the claim yourself

**1. Find the wallet's locks.** One `getProgramAccounts` call on the program:

```ts
const locks = await connection.getProgramAccounts(PROGRAM_ID, {
  filters: [
    { dataSize: 225 },                                        // TokenLock
    { memcmp: { offset: 8, bytes: owner.toBase58() } },       // its owner
    // { memcmp: { offset: 40, bytes: mint.toBase58() } },    // optional: one coin
  ],
});
```

**2. Work out what is claimable** from the lock's own fields
([layout and a real example](PROGRAM.md#tokenlock)):

```ts
const elapsed = now - purchaseTimestamp;
if (elapsed < lockDurationSeconds) return 0;                       // still in the first 3 days
const open = Math.min(7, Math.floor((elapsed - lockDurationSeconds) / trancheIntervalSeconds) + 1);
let claimable = 0n;
for (let i = 0; i < open; i++) if (!claimedPerTranche[i]) claimable += unlockSchedule[i];
```

**3. Send `claim_unlocked`** with `curve_creator`, `curve_token_index` and `lock_index`
copied from the lock, the accounts listed in the
[program reference](PROGRAM.md#claim_unlockedcurve_creator-curve_token_index-lock_index), and the `["params"]`
PDA as remaining account. 400,000 compute units are plenty.
[examples/claim-locks.mjs](../examples/claim-locks.mjs) is a complete implementation.

## For bots: choosing `lock_index`

`buy` creates the lock at `["lock", bonding_curve, buyer, lock_index]`, so `lock_index` must
be an index with **no live lock** for that wallet on that coin, or the buy fails.

- Do **not** use `LockCounter.count`: it counts open locks and goes down when one is fully
  claimed, so it can point at an index that is still in use.
- Do: derive the lock PDAs for indexes 0, 1, 2 … (128 is more than enough), fetch them with
  `getMultipleAccountsInfo` (at most 100 addresses per call), and use the first index whose
  account does not exist. [examples/trade.mjs](../examples/trade.mjs) does exactly this.
- A wallet can have at most **100 open locks per coin** (`TooManyLocks`). Claiming the
  fully opened ones closes them and frees their indexes.
- Remember that the buy's `min_tokens_out` covers the whole amount, and only 10% of it
  reaches the wallet now. A bot that sells right after buying can sell only that 10%.

## Common answers

| Message | What it means |
| --- | --- |
| `TokensStillLocked` (6009) | The first 3 days after that buy are not over yet. |
| `NothingToClaim` (6010) | Everything open so far is already claimed; the next seventh opens one day after the previous one. |
| `UnauthorizedLock` (6023) | The connected wallet is not the one that bought. Connect the buying wallet. |
| The claim page shows no locks | Check that the connected address is the wallet that made the buys (a bot's address, not your main wallet). |
