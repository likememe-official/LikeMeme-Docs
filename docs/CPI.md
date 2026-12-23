# Calling LikeMeme from another program (CPI)

`buy`, `sell` and `claim_unlocked` can be called from another Solana program with a
cross-program invocation. There is no Rust crate to install: the program is plain Anchor, so
an instruction is the 8-byte discriminator, the arguments in Borsh, and the accounts in the
order given on each instruction's page:

| Instruction | Data | Accounts |
| --- | --- | --- |
| [`buy`](instructions/BUY.md) | 32 bytes | 17, then the `["params"]` PDA |
| [`sell`](instructions/SELL.md) | 24 bytes | 11 |
| [`claim_unlocked`](instructions/CLAIM_UNLOCKED.md) | 56 bytes | 11, then the `["params"]` PDA |

The `["params"]` PDA (`GARE6qbv46kF5P5nSftK8UB66x2hLi2X1aT7Rzz8ZqNi`) goes **right after**
the named accounts, read-only. Without it `buy` and `claim_unlocked` fail with
`MissingPlatformParams` (6026).

## Rust

Written with `solana-program` 1.18 and checked with `cargo check`. Pass the account infos
in the program's order, then the LikeMeme program account.

```rust
use solana_program::{
    account_info::AccountInfo,
    entrypoint::ProgramResult,
    instruction::{AccountMeta, Instruction},
    program::invoke_signed,
    pubkey,
    pubkey::Pubkey,
};

pub const LIKEMEME: Pubkey = pubkey!("Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like");
const BUY: [u8; 8] = [102, 6, 61, 18, 1, 218, 235, 234];
const SELL: [u8; 8] = [51, 230, 133, 164, 1, 127, 131, 173];

// Writable flags, in the program's account order.
const BUY_WRITABLE: [bool; 18] = [
    true, true, false, true, false, true, true, // buyer … buyer token account
    true, true, true, false, false, // lock base, escrow, escrow token account, event authority, Jupiter Lock
    true, // fee recipient
    false, false, false, false, // Token-2022, Associated Token, System, Rent
    false, // remaining: the ["params"] PDA
];
const SELL_WRITABLE: [bool; 11] = [
    true, true, false, true, false, true, true, true, // seller … fee recipient
    false, false, false, // Token-2022, Associated Token, System
];

fn metas(accounts: &[AccountInfo], writable: &[bool]) -> Vec<AccountMeta> {
    accounts
        .iter()
        .zip(writable)
        .enumerate()
        .map(|(i, (a, &w))| AccountMeta { pubkey: *a.key, is_signer: i == 0, is_writable: w })
        .collect()
}

/// Buy through LikeMeme from your program.
/// `accounts`: the 17 accounts of `buy` in order, the `["params"]` PDA, then the
/// LikeMeme program account. `signer_seeds`: the buyer PDA's seeds, or `&[]` when the
/// buyer signed the transaction itself.
pub fn likememe_buy<'a>(
    accounts: &[AccountInfo<'a>],
    sol_amount: u64,
    min_tokens_out: u64,
    lock_index: u64,
    signer_seeds: &[&[&[u8]]],
) -> ProgramResult {
    let mut data = Vec::with_capacity(32);
    data.extend_from_slice(&BUY);
    data.extend_from_slice(&sol_amount.to_le_bytes());
    data.extend_from_slice(&min_tokens_out.to_le_bytes());
    data.extend_from_slice(&lock_index.to_le_bytes());
    let ix = Instruction { program_id: LIKEMEME, accounts: metas(&accounts[..18], &BUY_WRITABLE), data };
    invoke_signed(&ix, accounts, signer_seeds)
}

/// Sell through LikeMeme from your program.
/// `accounts`: the 11 accounts of `sell` in order, then the LikeMeme program account.
pub fn likememe_sell<'a>(
    accounts: &[AccountInfo<'a>],
    token_amount: u64,
    min_sol_out: u64,
    signer_seeds: &[&[&[u8]]],
) -> ProgramResult {
    let mut data = Vec::with_capacity(24);
    data.extend_from_slice(&SELL);
    data.extend_from_slice(&token_amount.to_le_bytes());
    data.extend_from_slice(&min_sol_out.to_le_bytes());
    let ix = Instruction { program_id: LIKEMEME, accounts: metas(&accounts[..11], &SELL_WRITABLE), data };
    invoke_signed(&ix, accounts, signer_seeds)
}
```

An Anchor program can do the same with `invoke_signed` on the `AccountInfo`s of its context,
or load [idl/like_token_platform.json](../idl/like_token_platform.json) into its client.

## When the buyer is a PDA of your program

- The PDA must be an account of the **System program with no data**, holding enough SOL for
  `sol_amount` plus rent: `buy` moves the SOL with System transfers and the PDA pays for the
  lock escrow and its token account (about 0.0019 SOL together) and its own token account
  (if missing) ([costs](instructions/BUY.md#what-it-costs-the-buyer)).
- The lock escrow belongs to the PDA, its creator and recipient. Only the PDA can claim it:
  your program calls Jupiter Lock's `claim_v2` later with `invoke_signed`
  ([accounts](LOCKS_AND_CLAIMS.md#option-3--build-the-claim-yourself)), and the tokens arrive
  in the PDA's own Token-2022 associated token account (an off-curve owner).
- Choose `lock_index` as described in
  [Locks and claiming](LOCKS_AND_CLAIMS.md#for-bots-choosing-lock_index).

## Things to plan for

- **10% now, 90% locked.** A buy delivers only 10% of `tokens_out` to the buyer's token
  account in the same transaction. Read the balance before and after rather than assuming
  `min_tokens_out` arrived.
- **The last buy before graduation** is filled only up to the tokens left and charges less
  than `sol_amount`. Read the SOL balance after the call too.
- **Graduation.** Once the curve is `complete`, `buy` and `sell` fail with
  `AlreadyGraduated` (6007); trade the Raydium pool instead ([Graduation](GRADUATION.md)).
- **Nesting depth.** Solana allows a stack height of 5. `buy` calls Jupiter Lock, which calls
  Token-2022 and logs its event through itself, and the Associated Token program, which calls
  Token-2022 and System: two levels below LikeMeme. Keep LikeMeme at height 3 or less.
- **Compute units.** A buy uses about 140,000 compute units and a sell about 28,000
  (measured on mainnet), on top of your own program's.
- **Events.** `BuyEvent` and `SellEvent` are still logged by the LikeMeme program inside
  your transaction ([Events](EVENTS.md)).
