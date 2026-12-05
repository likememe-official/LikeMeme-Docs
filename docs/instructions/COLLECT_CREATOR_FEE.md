# Collecting the creator's Raydium fees

**Before graduation** there is nothing to collect: the creator's 0.5% of every bonding-curve
trade is paid straight to the creator's wallet in the trade itself ([fees](../FEES.md#the-creators-share)).

**After graduation** the coin's Raydium liquidity is locked permanently with Raydium Burn & Earn
in two equal parts. The coin's creator receives the **Fee Key** NFT of one part, in the
creator wallet recorded on the coin's bonding curve. Whoever holds that NFT collects half of
the pool's liquidity fees, as often as they like, for as long as the coin trades. The
liquidity itself never moves.

A Fee Key is an ordinary NFT: it can be moved to another wallet, and the fees then go to
whoever holds it. Keep it in a wallet you control.

## On the website

Open your profile on https://likememe.fun, tab **Created**. The **Raydium fees** card lists
every graduated coin you hold a Fee Key for, with what is waiting, and **Claim fees** collects
them all. The SOL side arrives as plain SOL.

## Build it yourself

### Programs and addresses

| What | Address |
| --- | --- |
| Raydium Burn & Earn (LP lock) program | `LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE` |
| Raydium CPMM program | `CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C` |
| Lock authority | PDA `["lock_cp_authority_seed"]` of the LP lock program |
| CPMM authority | PDA `["vault_and_lp_mint_auth_seed"]` of the CPMM program |
| Locked liquidity record | PDA `["locked_liquidity", fee_key_nft_mint]` of the LP lock program |

### 1. Find your Fee Keys

A Fee Key is a classic SPL token (not Token-2022) with 0 decimals and an amount of 1. For each
such token in the wallet, derive its locked liquidity record and keep the ones that exist,
belong to the LP lock program and name that NFT:

```
LockedCpLiquidityState: [8 discriminator][8 locked_lp_amount][8 claimed_lp_amount]
  [8 unclaimed_lp_amount][8 last_lp][16 last_k][8 recent_epoch]
  [32 pool_id (offset 64)][32 fee_nft_mint (offset 96)][32 locked_owner][32 lp_mint]
```

Then read the pool at `pool_id` (a Raydium CPMM `PoolState`):

```
[8 discriminator][32 amm_config][32 pool_creator][32 token_0_vault (72)][32 token_1_vault (104)]
[32 lp_mint (136)][32 token_0_mint (168)][32 token_1_mint (200)]
[32 token_0_program (232)][32 token_1_program (264)][32 observation_key (296)] …
```

### 2. The `collect_cp_fees` instruction

Program: the LP lock program. Data: the discriminator `[8,30,51,199,209,184,247,133]`
followed by `fee_lp_amount` (`u64`); `18446744073709551615` (`u64::MAX`) collects everything.

| # | Account | Writable | Signer |
| --- | --- | --- | --- |
| 0 | lock authority | | |
| 1 | Fee Key owner | | yes |
| 2 | the owner's token account holding the Fee Key | | |
| 3 | locked liquidity record | yes | |
| 4 | Raydium CPMM program | | |
| 5 | CPMM authority | | |
| 6 | pool | yes | |
| 7 | LP mint | yes | |
| 8 | the owner's account for token 0 | yes | |
| 9 | the owner's account for token 1 | yes | |
| 10 | pool vault 0 | yes | |
| 11 | pool vault 1 | yes | |
| 12 | token 0 mint | | |
| 13 | token 1 mint | | |
| 14 | the lock authority's LP token account: associated token account of (LP mint, lock authority), classic token program | yes | |
| 15 | Token program `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA` | | |
| 16 | Token-2022 program `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` | | |
| 17 | Memo program `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr` | | |

One side of every Likememe pool is wrapped SOL (`So11111111111111111111111111111111111111112`,
classic token program), the other is the coin (Token-2022). Before the instruction, create
both receiving accounts with idempotent associated-token-account instructions (each with the
right token program); after it, close the wrapped SOL account to get plain SOL.

```ts
const LOCK = new PublicKey('LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE');
const CPMM = new PublicKey('CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C');
const lockAuthority = PublicKey.findProgramAddressSync([Buffer.from('lock_cp_authority_seed')], LOCK)[0];
const cpmmAuthority = PublicKey.findProgramAddressSync([Buffer.from('vault_and_lp_mint_auth_seed')], CPMM)[0];
const lockedLiquidity = PublicKey.findProgramAddressSync([Buffer.from('locked_liquidity'), nftMint.toBuffer()], LOCK)[0];
const r0 = getAssociatedTokenAddressSync(mint0, owner, false, program0);
const r1 = getAssociatedTokenAddressSync(mint1, owner, false, program1);

const amount = Buffer.alloc(8);
amount.writeBigUInt64LE(0xffffffffffffffffn); // all of it
const collect = new TransactionInstruction({
  programId: LOCK,
  data: Buffer.concat([Buffer.from([8, 30, 51, 199, 209, 184, 247, 133]), amount]),
  keys: [
    { pubkey: lockAuthority, isSigner: false, isWritable: false },
    { pubkey: owner, isSigner: true, isWritable: false },
    { pubkey: nftAccount, isSigner: false, isWritable: false },
    { pubkey: lockedLiquidity, isSigner: false, isWritable: true },
    { pubkey: CPMM, isSigner: false, isWritable: false },
    { pubkey: cpmmAuthority, isSigner: false, isWritable: false },
    { pubkey: pool, isSigner: false, isWritable: true },
    { pubkey: lpMint, isSigner: false, isWritable: true },
    { pubkey: r0, isSigner: false, isWritable: true },
    { pubkey: r1, isSigner: false, isWritable: true },
    { pubkey: vault0, isSigner: false, isWritable: true },
    { pubkey: vault1, isSigner: false, isWritable: true },
    { pubkey: mint0, isSigner: false, isWritable: false },
    { pubkey: mint1, isSigner: false, isWritable: false },
    { pubkey: getAssociatedTokenAddressSync(lpMint, lockAuthority, true, TOKEN_PROGRAM_ID), isSigner: false, isWritable: true },
    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr'), isSigner: false, isWritable: false },
  ],
});
// before: createAssociatedTokenAccountIdempotentInstruction(owner, r0, owner, mint0, program0) and the same for r1
// after:  createCloseAccountInstruction(<the wrapped SOL account>, owner, owner)
```

To see what a claim would pay without sending it, simulate the transaction and compare the
two receiving accounts before and after. A claim used between 56,000 and 161,000 compute
units in Likememe's tests; the website sets a limit of 400,000.
