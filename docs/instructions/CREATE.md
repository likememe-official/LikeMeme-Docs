# `create`

Creates a coin: its Token-2022 mint with on-mint metadata, its bonding curve and its two
token vaults. Mints the whole supply and revokes the mint authority in the same instruction.

Signed by the **creator** and by a **new keypair that becomes the mint** (any fresh keypair).

## Instruction data

| Offset | Field | Type | Rule |
| --- | --- | --- | --- |
| 0 | discriminator | `[u8; 8]` | `[24,30,200,40,5,28,7,119]` (`sha256("global:create")[0..8]`) |
| 8 | `token_index` | `u64` | must equal `total_tokens_created` in the global config (`InvalidTokenIndex`, 6019) |
| 16 | `name` | `string` | at most 32 bytes of UTF-8 (`NameTooLong`, 6000) |
| … | `symbol` | `string` | at most 10 bytes (`SymbolTooLong`, 6001) |
| … | `uri` | `string` | at most 200 bytes (`UriTooLong`, 6002) |
| … | `twitter` | `Option<string>` | at most 100 bytes (`UriTooLong`, 6002) |
| … | `telegram` | `Option<string>` | at most 100 bytes |
| … | `website` | `Option<string>` | at most 100 bytes |

Borsh encoding: a `string` is a `u32` little-endian byte length followed by the UTF-8 bytes;
an `Option` is one byte `0` (none) or `1` followed by the value. Limits are in **bytes**, not
characters.

## Accounts

| # | Account | Writable | Signer | Address |
| --- | --- | --- | --- | --- |
| 0 | creator | yes | yes | pays the fee and every rent below |
| 1 | bonding curve | yes | | `["curve", creator, token_index (u64 LE)]`, created here |
| 2 | mint | yes | **yes** | the new keypair, created here |
| 3 | trading vault | yes | | Token-2022 associated token account of (mint, bonding curve), created here |
| 4 | reserve vault | yes | | `["dex_vault", mint]`, created here (`InvalidDexVault`, 6031, if it is not that PDA) |
| 5 | global config | yes | | `["config"]` = `XAsGFEzujB3HyHTGufr7rwdcYhmGM4ZB1vtGEHywAU8` |
| 6 | fee recipient | yes | | `fee_recipient` of the global config = `8iZuCijvXoRmxvxNJxUuvs6Do9kgbBfmaojrkhjiW2p3` (`InvalidFeeRecipient`, 6022) |
| 7 | global lock counter | yes | | `["global_locks", bonding_curve]`, created here |
| 8 | Token-2022 program | | | `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` |
| 9 | Associated Token program | | | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` |
| 10 | System program | | | `11111111111111111111111111111111` |
| 11 | Rent sysvar | | | `SysvarRent111111111111111111111111111111111` |

## What it costs the creator

| | SOL | Comes back? |
| --- | --- | --- |
| Creation fee, to the fee recipient | 0.08 | no |
| Bonding curve account, 393 bytes | 0.00362616 | no |
| Mint with its metadata (523 bytes for LIKEMEME; grows with the name, URI and links) | about 0.0033 | no |
| Trading vault, 170 bytes | 0.00151384 | no |
| Reserve vault, 165 bytes | 0.00148844 | no |
| Global lock counter, 49 bytes | 0.00089916 | no |
| **Total** (LIKEMEME) | **0.090855** | plus the network fee |

## What it does

1. Creates the mint (Token-2022, 6 decimals) with the `MetadataPointer` extension pointing at
   the mint itself, the bonding curve as pointer authority and as mint authority.
2. Writes the `TokenMetadata`: `name`, `symbol`, `uri`, and the additional fields
   `createdOn = https://likememe.fun` and, when given, `twitter`, `telegram`, `website`.
   Then sets the metadata update authority to none: the metadata can never change.
3. Creates the trading vault and the reserve vault, mints **793,100,000** tokens into the
   trading vault and **206,900,000** into the reserve vault, then revokes the mint
   authority. There is no freeze authority.
4. Writes the `BondingCurve` with the [starting reserves](../BONDING_CURVE.md#reserves-and-price)
   and creates the global lock counter (`total_active = 0`).
5. Charges the 0.08 SOL creation fee, adds 1 to `total_tokens_created` and emits
   [`TokenCreated`](../EVENTS.md).

Fails with `PlatformPaused` (6011) while the platform is paused.

## Choosing `token_index`

`token_index` is a global counter, not a per-creator one: read `total_tokens_created` from
the global config (offset 104, `u64`) right before sending. If another coin is created
first, your transaction fails with `InvalidTokenIndex` (6019): read the counter again,
derive the new curve address, and send again.

Global config layout: 8 discriminator, `authority` (32), `fee_recipient` (32), a third
administrative key (32), `total_tokens_created` (`u64`, offset 104), `paused` (`bool`,
offset 112).

## The metadata file

`uri` points to a JSON file. Likememe writes:

```json
{
  "name": "LikeMeme",
  "symbol": "LIKEMEME",
  "description": "…",
  "image": "https://gateway.pinata.cloud/ipfs/<image CID>",
  "showName": true,
  "createdOn": "https://likememe.fun",
  "twitter": "https://x.com/likelamm",
  "website": "https://likememe.fun"
}
```

## Create with a first buy

The creator's first buy is a normal [`buy`](BUY.md) placed in the **same transaction**,
right after `create`, so nobody can buy between the two. The first buy follows the same
rules as every buy (at most 1 SOL, 10% now and 90% locked).

Measured on mainnet (LIKEMEME's creation transaction): `create` used **136,648** compute
units, the whole create + first buy transaction **211,397**. Likememe sets a limit of
**400,000** for create + buy and **300,000** for a create alone.

## Code (TypeScript)

```ts
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY, TransactionInstruction, Keypair } from '@solana/web3.js';
import { ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';

const PROGRAM_ID = new PublicKey('Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like');
const pda = (seeds: Buffer[]) => PublicKey.findProgramAddressSync(seeds, PROGRAM_ID)[0];
const u64 = (v: bigint) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(v); return b; };
const str = (s: string) => { const b = Buffer.from(s, 'utf8'); const n = Buffer.alloc(4); n.writeUInt32LE(b.length); return Buffer.concat([n, b]); };
const opt = (s?: string) => (s ? Buffer.concat([Buffer.from([1]), str(s)]) : Buffer.from([0]));

function createInstruction(creator: PublicKey, mint: Keypair, tokenIndex: bigint, feeRecipient: PublicKey,
  m: { name: string; symbol: string; uri: string; twitter?: string; telegram?: string; website?: string }) {
  const curve = pda([Buffer.from('curve'), creator.toBuffer(), u64(tokenIndex)]);
  const data = Buffer.concat([
    Buffer.from([24, 30, 200, 40, 5, 28, 7, 119]),
    u64(tokenIndex), str(m.name), str(m.symbol), str(m.uri), opt(m.twitter), opt(m.telegram), opt(m.website),
  ]);
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    data,
    keys: [
      { pubkey: creator, isSigner: true, isWritable: true },
      { pubkey: curve, isSigner: false, isWritable: true },
      { pubkey: mint.publicKey, isSigner: true, isWritable: true },
      { pubkey: getAssociatedTokenAddressSync(mint.publicKey, curve, true, TOKEN_2022_PROGRAM_ID), isSigner: false, isWritable: true },
      { pubkey: pda([Buffer.from('dex_vault'), mint.publicKey.toBuffer()]), isSigner: false, isWritable: true },
      { pubkey: pda([Buffer.from('config')]), isSigner: false, isWritable: true },
      { pubkey: feeRecipient, isSigner: false, isWritable: true },
      { pubkey: pda([Buffer.from('global_locks'), curve.toBuffer()]), isSigner: false, isWritable: true },
      { pubkey: TOKEN_2022_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: ASSOCIATED_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
    ],
  });
}
// The transaction is signed by the creator and by `mint`.
```
