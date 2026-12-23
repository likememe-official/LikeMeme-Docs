# Locks and claiming

**Bought a LikeMeme coin with a bot, a script or another app? Your locked tokens are yours,
and you can claim them here:**

### → [likememe.fun/claim](https://likememe.fun/claim) — connect the wallet that bought, then press Claim

The rest of this page explains the rule and the other ways to claim.

---

## The rule

Every buy on a LikeMeme bonding curve, from any app or bot, is split by the program itself:

- **10%** of the tokens go to the buyer's wallet at once;
- **90%** are locked for the buyer, one lock per buy.

Since 17 December 2026 each lock is a **Jupiter Lock escrow** (program
`LocpQgucEQHbqNABEYvBvwoxCPsSbG91A1QaQhQQqjn`) that the buy itself creates, with the buyer as
its creator and its only recipient. Nobody can cancel it, shorten it or change who receives
it, the LikeMeme team included, and LikeMeme's program has no power over it once made. Locks
made before that date are `TokenLock` accounts of the LikeMeme program; they follow the same
schedule and are claimed with `claim_unlocked`.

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
else, the LikeMeme team included, can claim or move them. The rent of the lock (paid at the
buy) comes back to the wallet when the lock is closed after its last claim: the Claims page
does that with the last claim.

Graduation does not change anything: after a coin moves to Raydium, its locks keep opening
on the same schedule and are claimed the same way.

## Option 1 — on the website (easiest)

1. Open **https://likememe.fun/claim** (on a phone: inside the Phantom or Solflare app's
   browser, or tap the wallet in the connect list and choose "Open in app").
2. On your first visit, read and accept the risk notice.
3. Connect **the same wallet that made the buys**:
   - **Phantom** or **Solflare**, or
   - the Google, X or e-mail account you use on LikeMeme, if you bought on LikeMeme.
4. The page lists every lock that wallet owns, on every LikeMeme coin. It reads them straight
   from the blockchain, so buys made by bots, scripts, Telegram bots or other apps all show up.
   Each card shows what is claimable now and a countdown to the next unlock.
5. Press **Claim** and approve in your wallet. The cost is a normal Solana transaction fee.

Locks made since 17 December 2026 are Jupiter Lock escrows, so they also show, and can be
claimed, in Jupiter's own lock app (https://lock.jup.ag) with the same wallet.

**If the buys came from a trading bot.** The bot traded from a normal Solana wallet. Open
the bot's wallet settings, export that wallet's private key, and import it into Phantom or
Solflare as a new account (Add account → Import private key). Then connect that account on
https://likememe.fun/claim.

> Import a private key only inside the official Phantom or Solflare app, on your own device.
> Never paste a private key or a seed phrase into a website, a form, a chat or a DM.
> likememe.fun never asks for one, and nobody from LikeMeme will contact you to help you claim.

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

### Locks made since 17 December 2026 (Jupiter Lock escrows)

**1. Find the wallet's escrows.** One `getProgramAccounts` call on Jupiter Lock:

```ts
const JUP_LOCK = new PublicKey('LocpQgucEQHbqNABEYvBvwoxCPsSbG91A1QaQhQQqjn');
const escrows = await connection.getProgramAccounts(JUP_LOCK, {
  filters: [
    { dataSize: 296 },                                        // VestingEscrow
    { memcmp: { offset: 8, bytes: owner.toBase58() } },       // its recipient
    // { memcmp: { offset: 40, bytes: mint.toBase58() } },    // optional: one coin
  ],
});
```

The escrow's fields (little-endian): `recipient` at 8, `token_mint` at 40, `creator` at 72,
`base` at 104, then `cliff_time` (u64) at 144, `frequency` at 152, `cliff_unlock_amount` at
160, `amount_per_period` at 168, `number_of_period` at 176, `total_claimed_amount` at 184.
The escrow a buy made has the buyer as `creator`, and its `base` is
`["jup_lock_base", bonding_curve, buyer, lock_index]` of the LikeMeme program.

**2. What is claimable:**

```ts
if (now < cliffTime) return 0n;
const periods = Math.min(numberOfPeriod, Math.floor((now - cliffTime) / frequency));
const unlocked = cliffUnlockAmount + amountPerPeriod * BigInt(periods);
const claimable = unlocked - totalClaimedAmount;
```

**3. Send Jupiter Lock's `claim_v2`** (data: discriminator `[229,87,46,162,21,157,231,114]`,
`max_amount` u64 = `u64::MAX`, then `0` for no remaining-accounts info), accounts: escrow (w),
mint, escrow token account (w), recipient (w, signer), recipient's Token-2022 token account (w),
Memo program `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`, Token-2022 program, Jupiter Lock's
event authority `AqUDk3wybxjZujrNbKmjr2YTUZ8RA1a1nyGgs1zSmvTG`, Jupiter Lock program. After the
last claim, its `close_vesting_escrow` (signed by the creator, the buyer) returns the rent.
[examples/claim-locks.mjs](../examples/claim-locks.mjs) does all of this.

### Locks made before 17 December 2026 (`TokenLock`)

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

`buy` creates the lock escrow at `["escrow", base]` of Jupiter Lock, where `base` is
`["jup_lock_base", bonding_curve, buyer, lock_index]` of the LikeMeme program, so
`lock_index` must be a number whose escrow does not exist yet for that wallet on that coin,
or the buy fails.

- A **random u64** works, and lets one wallet send several buys at once without two of
  them picking the same number. [examples/trade.mjs](../examples/trade.mjs) does this.
- There is no limit to the number of locks a wallet can hold on a coin.
- Remember that the buy's `min_tokens_out` covers the whole amount, and only 10% of it
  stays free in the wallet. A bot that sells right after buying can sell only that 10%.

## Common answers

| Message | What it means |
| --- | --- |
| `TokensStillLocked` (6009) | The first 3 days after that buy are not over yet (a lock made before 17 December 2026). |
| `NothingToClaim` (6010) | Everything open so far is already claimed; the next seventh opens one day after the previous one. |
| `UnauthorizedLock` (6023) | The connected wallet is not the one that bought. Connect the buying wallet. |
| The claim page shows no locks | Check that the connected address is the wallet that made the buys (a bot's address, not your main wallet). |
