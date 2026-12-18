// The Anchor IDL of the Likememe program, Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like,
// as a TypeScript type and value for Anchor 0.29 clients. Same content as like_token_platform.json.

export type LikeTokenPlatform = {
  "version": "1.1.0",
  "name": "like_token_platform",
  "instructions": [
    {
      "name": "initialize",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "programData",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "feeRecipient",
          "type": "publicKey"
        }
      ]
    },
    {
      "name": "forceCloseConfig",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "closeConfig",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "create",
      "accounts": [
        {
          "name": "creator",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "dexVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalLockCounter",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "tokenIndex",
          "type": "u64"
        },
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "symbol",
          "type": "string"
        },
        {
          "name": "uri",
          "type": "string"
        },
        {
          "name": "twitter",
          "type": {
            "option": "string"
          }
        },
        {
          "name": "telegram",
          "type": {
            "option": "string"
          }
        },
        {
          "name": "website",
          "type": {
            "option": "string"
          }
        }
      ]
    },
    {
      "name": "buy",
      "accounts": [
        {
          "name": "buyer",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "creator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "buyerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupBase",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupEscrow",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupEscrowToken",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupEventAuthority",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "jupLockProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "solAmount",
          "type": "u64"
        },
        {
          "name": "minTokensOut",
          "type": "u64"
        },
        {
          "name": "lockIndex",
          "type": "u64"
        }
      ]
    },
    {
      "name": "sell",
      "accounts": [
        {
          "name": "seller",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "creator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "sellerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "tokenAmount",
          "type": "u64"
        },
        {
          "name": "minSolOut",
          "type": "u64"
        }
      ]
    },
    {
      "name": "claimUnlocked",
      "accounts": [
        {
          "name": "owner",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurvePda",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "ownerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenLock",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "lockCounter",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalLockCounter",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "curveCreator",
          "type": "publicKey"
        },
        {
          "name": "curveTokenIndex",
          "type": "u64"
        },
        {
          "name": "lockIndex",
          "type": "u64"
        }
      ]
    },
    {
      "name": "emergencyPause",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "unpause",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "proposeAuthority",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "pendingAuthority",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "newAuthority",
          "type": "publicKey"
        }
      ]
    },
    {
      "name": "acceptAuthority",
      "accounts": [
        {
          "name": "newAuthority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "pendingAuthority",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "previousAuthority",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "initPlatformParams",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "platformParams",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "graduationSolThreshold",
          "type": "u64"
        },
        {
          "name": "lockDurationSeconds",
          "type": "i64"
        },
        {
          "name": "trancheIntervalSeconds",
          "type": "i64"
        }
      ]
    },
    {
      "name": "updatePlatformParams",
      "accounts": [
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "platformParams",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "param",
          "type": "u8"
        },
        {
          "name": "value",
          "type": "i64"
        }
      ]
    },
    {
      "name": "closeEmptyVaults",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurvePda",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "dexVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "curveCreator",
          "type": "publicKey"
        },
        {
          "name": "curveTokenIndex",
          "type": "u64"
        },
        {
          "name": "curveBump",
          "type": "u8"
        }
      ]
    },
    {
      "name": "graduate",
      "accounts": [
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "dexVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduatorWsol",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduatorToken",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduatorLp",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "wsolMint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "cpmmProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "ammConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "cpmmAuthority",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "poolState",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "lpMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token0Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token1Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "createPoolFee",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "observation",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "token2022Program",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "lockGraduatedLiquidity",
      "accounts": [
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creator",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "graduator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "poolState",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "lpMint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "graduatorLp",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token0Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token1Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "lockProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "lockAuthority",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "lockedLpVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorFeeKeyMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorFeeKeyAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorLockedLiquidity",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorFeeKeyMetadata",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformFeeKeyMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformFeeKeyAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformLockedLiquidity",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformFeeKeyMetadata",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "metadataProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "GlobalConfig",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "publicKey"
          },
          {
            "name": "feeRecipient",
            "type": "publicKey"
          },
          {
            "name": "migrationAuthority",
            "type": "publicKey"
          },
          {
            "name": "totalTokensCreated",
            "type": "u64"
          },
          {
            "name": "paused",
            "type": "bool"
          },
          {
            "name": "lastAdminAction",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "PendingAuthority",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "current",
            "type": "publicKey"
          },
          {
            "name": "proposed",
            "type": "publicKey"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "PlatformParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "graduationSolThreshold",
            "type": "u64"
          },
          {
            "name": "lockDurationSeconds",
            "type": "i64"
          },
          {
            "name": "trancheIntervalSeconds",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "BondingCurve",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "mint",
            "type": "publicKey"
          },
          {
            "name": "creator",
            "type": "publicKey"
          },
          {
            "name": "tokenIndex",
            "type": "u64"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "symbol",
            "type": "string"
          },
          {
            "name": "uri",
            "type": "string"
          },
          {
            "name": "virtualTokenReserves",
            "type": "u64"
          },
          {
            "name": "virtualSolReserves",
            "type": "u64"
          },
          {
            "name": "realTokenReserves",
            "type": "u64"
          },
          {
            "name": "realSolReserves",
            "type": "u64"
          },
          {
            "name": "totalSupply",
            "type": "u64"
          },
          {
            "name": "complete",
            "type": "bool"
          },
          {
            "name": "migrated",
            "type": "bool"
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "lastTradeTimestamp",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "TokenLock",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "type": "publicKey"
          },
          {
            "name": "mint",
            "type": "publicKey"
          },
          {
            "name": "lockIndex",
            "type": "u64"
          },
          {
            "name": "totalLocked",
            "type": "u64"
          },
          {
            "name": "totalClaimed",
            "type": "u64"
          },
          {
            "name": "purchaseTimestamp",
            "type": "i64"
          },
          {
            "name": "unlockSchedule",
            "type": {
              "array": [
                "u64",
                7
              ]
            }
          },
          {
            "name": "claimedPerTranche",
            "type": {
              "array": [
                "bool",
                7
              ]
            }
          },
          {
            "name": "bump",
            "type": "u8"
          },
          {
            "name": "curveCreator",
            "type": "publicKey"
          },
          {
            "name": "curveTokenIndex",
            "type": "u64"
          },
          {
            "name": "curveBump",
            "type": "u8"
          },
          {
            "name": "lockDurationSeconds",
            "type": "i64"
          },
          {
            "name": "trancheIntervalSeconds",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "LockCounter",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "type": "publicKey"
          },
          {
            "name": "mint",
            "type": "publicKey"
          },
          {
            "name": "count",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "GlobalLockCounter",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "bondingCurve",
            "type": "publicKey"
          },
          {
            "name": "totalActive",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "ConfigInitialized",
      "fields": [
        {
          "name": "authority",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "feeRecipient",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "AuthorityProposed",
      "fields": [
        {
          "name": "current",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "proposed",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "AuthorityChanged",
      "fields": [
        {
          "name": "previous",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "newAuthority",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "TokenCreated",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "creator",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenIndex",
          "type": "u64",
          "index": false
        },
        {
          "name": "name",
          "type": "string",
          "index": false
        },
        {
          "name": "symbol",
          "type": "string",
          "index": false
        },
        {
          "name": "uri",
          "type": "string",
          "index": false
        },
        {
          "name": "twitter",
          "type": {
            "option": "string"
          },
          "index": false
        },
        {
          "name": "telegram",
          "type": {
            "option": "string"
          },
          "index": false
        },
        {
          "name": "website",
          "type": {
            "option": "string"
          },
          "index": false
        },
        {
          "name": "virtualToken",
          "type": "u64",
          "index": false
        },
        {
          "name": "virtualSol",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "BuyEvent",
      "fields": [
        {
          "name": "buyer",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensReceived",
          "type": "u64",
          "index": false
        },
        {
          "name": "immediateTokens",
          "type": "u64",
          "index": false
        },
        {
          "name": "lockedTokens",
          "type": "u64",
          "index": false
        },
        {
          "name": "fee",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "JupiterLockCreated",
      "fields": [
        {
          "name": "buyer",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "escrow",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "lockIndex",
          "type": "u64",
          "index": false
        },
        {
          "name": "amount",
          "type": "u64",
          "index": false
        },
        {
          "name": "cliffTime",
          "type": "i64",
          "index": false
        },
        {
          "name": "frequency",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "SellEvent",
      "fields": [
        {
          "name": "seller",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "solReceived",
          "type": "u64",
          "index": false
        },
        {
          "name": "fee",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "ClaimEvent",
      "fields": [
        {
          "name": "owner",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "amount",
          "type": "u64",
          "index": false
        },
        {
          "name": "daysClaimed",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        },
        {
          "name": "fullyClaimed",
          "type": "bool",
          "index": false
        }
      ]
    },
    {
      "name": "GraduationReached",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solCollected",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensReserved",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "MigrationWithdrawEvent",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solWithdrawn",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensWithdrawn",
          "type": "u64",
          "index": false
        },
        {
          "name": "bot",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "Graduated",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "pool",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "lpMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solToPool",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensToPool",
          "type": "u64",
          "index": false
        },
        {
          "name": "unsoldBurned",
          "type": "u64",
          "index": false
        },
        {
          "name": "reserveBurned",
          "type": "u64",
          "index": false
        },
        {
          "name": "platformFee",
          "type": "u64",
          "index": false
        },
        {
          "name": "raydiumFee",
          "type": "u64",
          "index": false
        },
        {
          "name": "lpAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "LiquidityLocked",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "pool",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "lpAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "creatorLp",
          "type": "u64",
          "index": false
        },
        {
          "name": "platformLp",
          "type": "u64",
          "index": false
        },
        {
          "name": "creatorFeeKey",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "platformFeeKey",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "rentLeftToPlatform",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "NameTooLong",
      "msg": "Name too long"
    },
    {
      "code": 6001,
      "name": "SymbolTooLong",
      "msg": "Symbol too long"
    },
    {
      "code": 6002,
      "name": "UriTooLong",
      "msg": "URI too long"
    },
    {
      "code": 6003,
      "name": "Overflow",
      "msg": "Arithmetic overflow"
    },
    {
      "code": 6004,
      "name": "Underflow",
      "msg": "Arithmetic underflow"
    },
    {
      "code": 6005,
      "name": "ExceedsMaxBuy",
      "msg": "Exceeds max buy percentage"
    },
    {
      "code": 6006,
      "name": "SlippageExceeded",
      "msg": "Slippage exceeded"
    },
    {
      "code": 6007,
      "name": "AlreadyGraduated",
      "msg": "Token already graduated"
    },
    {
      "code": 6008,
      "name": "AlreadyMigrated",
      "msg": "Token already migrated"
    },
    {
      "code": 6009,
      "name": "TokensStillLocked",
      "msg": "Tokens still locked"
    },
    {
      "code": 6010,
      "name": "NothingToClaim",
      "msg": "Nothing to claim"
    },
    {
      "code": 6011,
      "name": "PlatformPaused",
      "msg": "Platform is paused"
    },
    {
      "code": 6012,
      "name": "TradeCooldown",
      "msg": "Trade cooldown active"
    },
    {
      "code": 6013,
      "name": "TooManyLocks",
      "msg": "Too many locks for this wallet"
    },
    {
      "code": 6014,
      "name": "InvalidWsolVault",
      "msg": "Invalid wSOL vault PDA"
    },
    {
      "code": 6015,
      "name": "NotGraduatedYet",
      "msg": "Token not yet graduated"
    },
    {
      "code": 6016,
      "name": "LocksStillActive",
      "msg": "Locks still active — wait for all users to claim"
    },
    {
      "code": 6017,
      "name": "InsufficientFunds",
      "msg": "Insufficient funds — curve balance too low"
    },
    {
      "code": 6018,
      "name": "VaultNotEmpty",
      "msg": "Vault still holds tokens — cannot close"
    },
    {
      "code": 6019,
      "name": "InvalidTokenIndex",
      "msg": "Invalid token index — dwe matche total_tokens_created"
    },
    {
      "code": 6020,
      "name": "MigrationDeadlineNotReached",
      "msg": "Migration deadline not reached — tann 48h apre graduation"
    },
    {
      "code": 6021,
      "name": "Unauthorized",
      "msg": "Caller not authorized"
    },
    {
      "code": 6022,
      "name": "InvalidFeeRecipient",
      "msg": "Invalid fee recipient"
    },
    {
      "code": 6023,
      "name": "UnauthorizedLock",
      "msg": "Unauthorized — not your lock"
    },
    {
      "code": 6024,
      "name": "InvalidMint",
      "msg": "Mint mismatch"
    },
    {
      "code": 6025,
      "name": "InvalidCreator",
      "msg": "Invalid creator or bonding curve"
    },
    {
      "code": 6026,
      "name": "MissingPlatformParams",
      "msg": "Platform params account [b\\params\\] missing or invalid"
    },
    {
      "code": 6027,
      "name": "InvalidBuyerTokenAccount",
      "msg": "Buyer token account is not the buyer's Token-2022 ATA for this mint"
    },
    {
      "code": 6028,
      "name": "ScheduleDecrease",
      "msg": "Lock duration and tranche interval can only increase (existing locks follow them)"
    },
    {
      "code": 6029,
      "name": "ScheduleTooLong",
      "msg": "Lock duration or tranche interval is longer than the platform allows"
    },
    {
      "code": 6030,
      "name": "ZeroBuy",
      "msg": "A buy must spend SOL and receive tokens"
    },
    {
      "code": 6031,
      "name": "InvalidDexVault",
      "msg": "dex_vault is not the PDA [b\\dex_vault\\, mint]"
    },
    {
      "code": 6032,
      "name": "InvalidJupiterLock",
      "msg": "Jupiter Lock program or lock base account is not the expected one"
    },
    {
      "code": 6033,
      "name": "GraduationTooSmall",
      "msg": "Curve SOL too small to pay graduation costs and seed the pool"
    },
    {
      "code": 6034,
      "name": "InvalidRaydiumAccount",
      "msg": "A Raydium account is not the expected one"
    },
    {
      "code": 6035,
      "name": "RaydiumPoolCreationOff",
      "msg": "Raydium has turned pool creation off for this AmmConfig"
    },
    {
      "code": 6036,
      "name": "RaydiumPoolFeeTooHigh",
      "msg": "Raydium's pool creation fee is above the program's ceiling"
    },
    {
      "code": 6037,
      "name": "NothingToLock",
      "msg": "No LP to lock"
    }
  ],
  "metadata": {
    "address": "Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like"
  }
};

export const IDL: LikeTokenPlatform = {
  "version": "1.1.0",
  "name": "like_token_platform",
  "instructions": [
    {
      "name": "initialize",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "programData",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "feeRecipient",
          "type": "publicKey"
        }
      ]
    },
    {
      "name": "forceCloseConfig",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "closeConfig",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "create",
      "accounts": [
        {
          "name": "creator",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "dexVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalLockCounter",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "tokenIndex",
          "type": "u64"
        },
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "symbol",
          "type": "string"
        },
        {
          "name": "uri",
          "type": "string"
        },
        {
          "name": "twitter",
          "type": {
            "option": "string"
          }
        },
        {
          "name": "telegram",
          "type": {
            "option": "string"
          }
        },
        {
          "name": "website",
          "type": {
            "option": "string"
          }
        }
      ]
    },
    {
      "name": "buy",
      "accounts": [
        {
          "name": "buyer",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "creator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "buyerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupBase",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupEscrow",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupEscrowToken",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "jupEventAuthority",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "jupLockProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "solAmount",
          "type": "u64"
        },
        {
          "name": "minTokensOut",
          "type": "u64"
        },
        {
          "name": "lockIndex",
          "type": "u64"
        }
      ]
    },
    {
      "name": "sell",
      "accounts": [
        {
          "name": "seller",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "creator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "sellerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "tokenAmount",
          "type": "u64"
        },
        {
          "name": "minSolOut",
          "type": "u64"
        }
      ]
    },
    {
      "name": "claimUnlocked",
      "accounts": [
        {
          "name": "owner",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurvePda",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "ownerTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenLock",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "lockCounter",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "globalLockCounter",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "curveCreator",
          "type": "publicKey"
        },
        {
          "name": "curveTokenIndex",
          "type": "u64"
        },
        {
          "name": "lockIndex",
          "type": "u64"
        }
      ]
    },
    {
      "name": "emergencyPause",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "unpause",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "proposeAuthority",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "pendingAuthority",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "newAuthority",
          "type": "publicKey"
        }
      ]
    },
    {
      "name": "acceptAuthority",
      "accounts": [
        {
          "name": "newAuthority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "pendingAuthority",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "previousAuthority",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "initPlatformParams",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "platformParams",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "graduationSolThreshold",
          "type": "u64"
        },
        {
          "name": "lockDurationSeconds",
          "type": "i64"
        },
        {
          "name": "trancheIntervalSeconds",
          "type": "i64"
        }
      ]
    },
    {
      "name": "updatePlatformParams",
      "accounts": [
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "platformParams",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "param",
          "type": "u8"
        },
        {
          "name": "value",
          "type": "i64"
        }
      ]
    },
    {
      "name": "closeEmptyVaults",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurvePda",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "dexVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "curveCreator",
          "type": "publicKey"
        },
        {
          "name": "curveTokenIndex",
          "type": "u64"
        },
        {
          "name": "curveBump",
          "type": "u8"
        }
      ]
    },
    {
      "name": "graduate",
      "accounts": [
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "mint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "dexVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tradingVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduatorWsol",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduatorToken",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "graduatorLp",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "wsolMint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "cpmmProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "ammConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "cpmmAuthority",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "poolState",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "lpMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token0Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token1Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "createPoolFee",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "observation",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "token2022Program",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "lockGraduatedLiquidity",
      "accounts": [
        {
          "name": "globalConfig",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "bondingCurve",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creator",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "graduator",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "poolState",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "lpMint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "graduatorLp",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token0Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "token1Vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "lockProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "lockAuthority",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "lockedLpVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorFeeKeyMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorFeeKeyAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorLockedLiquidity",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creatorFeeKeyMetadata",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformFeeKeyMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformFeeKeyAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformLockedLiquidity",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "platformFeeKeyMetadata",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "metadataProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "associatedTokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "GlobalConfig",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "publicKey"
          },
          {
            "name": "feeRecipient",
            "type": "publicKey"
          },
          {
            "name": "migrationAuthority",
            "type": "publicKey"
          },
          {
            "name": "totalTokensCreated",
            "type": "u64"
          },
          {
            "name": "paused",
            "type": "bool"
          },
          {
            "name": "lastAdminAction",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "PendingAuthority",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "current",
            "type": "publicKey"
          },
          {
            "name": "proposed",
            "type": "publicKey"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "PlatformParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "graduationSolThreshold",
            "type": "u64"
          },
          {
            "name": "lockDurationSeconds",
            "type": "i64"
          },
          {
            "name": "trancheIntervalSeconds",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "BondingCurve",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "mint",
            "type": "publicKey"
          },
          {
            "name": "creator",
            "type": "publicKey"
          },
          {
            "name": "tokenIndex",
            "type": "u64"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "symbol",
            "type": "string"
          },
          {
            "name": "uri",
            "type": "string"
          },
          {
            "name": "virtualTokenReserves",
            "type": "u64"
          },
          {
            "name": "virtualSolReserves",
            "type": "u64"
          },
          {
            "name": "realTokenReserves",
            "type": "u64"
          },
          {
            "name": "realSolReserves",
            "type": "u64"
          },
          {
            "name": "totalSupply",
            "type": "u64"
          },
          {
            "name": "complete",
            "type": "bool"
          },
          {
            "name": "migrated",
            "type": "bool"
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "lastTradeTimestamp",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "TokenLock",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "type": "publicKey"
          },
          {
            "name": "mint",
            "type": "publicKey"
          },
          {
            "name": "lockIndex",
            "type": "u64"
          },
          {
            "name": "totalLocked",
            "type": "u64"
          },
          {
            "name": "totalClaimed",
            "type": "u64"
          },
          {
            "name": "purchaseTimestamp",
            "type": "i64"
          },
          {
            "name": "unlockSchedule",
            "type": {
              "array": [
                "u64",
                7
              ]
            }
          },
          {
            "name": "claimedPerTranche",
            "type": {
              "array": [
                "bool",
                7
              ]
            }
          },
          {
            "name": "bump",
            "type": "u8"
          },
          {
            "name": "curveCreator",
            "type": "publicKey"
          },
          {
            "name": "curveTokenIndex",
            "type": "u64"
          },
          {
            "name": "curveBump",
            "type": "u8"
          },
          {
            "name": "lockDurationSeconds",
            "type": "i64"
          },
          {
            "name": "trancheIntervalSeconds",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "LockCounter",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "type": "publicKey"
          },
          {
            "name": "mint",
            "type": "publicKey"
          },
          {
            "name": "count",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "GlobalLockCounter",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "bondingCurve",
            "type": "publicKey"
          },
          {
            "name": "totalActive",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "ConfigInitialized",
      "fields": [
        {
          "name": "authority",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "feeRecipient",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "AuthorityProposed",
      "fields": [
        {
          "name": "current",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "proposed",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "AuthorityChanged",
      "fields": [
        {
          "name": "previous",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "newAuthority",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "TokenCreated",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "creator",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenIndex",
          "type": "u64",
          "index": false
        },
        {
          "name": "name",
          "type": "string",
          "index": false
        },
        {
          "name": "symbol",
          "type": "string",
          "index": false
        },
        {
          "name": "uri",
          "type": "string",
          "index": false
        },
        {
          "name": "twitter",
          "type": {
            "option": "string"
          },
          "index": false
        },
        {
          "name": "telegram",
          "type": {
            "option": "string"
          },
          "index": false
        },
        {
          "name": "website",
          "type": {
            "option": "string"
          },
          "index": false
        },
        {
          "name": "virtualToken",
          "type": "u64",
          "index": false
        },
        {
          "name": "virtualSol",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "BuyEvent",
      "fields": [
        {
          "name": "buyer",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensReceived",
          "type": "u64",
          "index": false
        },
        {
          "name": "immediateTokens",
          "type": "u64",
          "index": false
        },
        {
          "name": "lockedTokens",
          "type": "u64",
          "index": false
        },
        {
          "name": "fee",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "JupiterLockCreated",
      "fields": [
        {
          "name": "buyer",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "escrow",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "lockIndex",
          "type": "u64",
          "index": false
        },
        {
          "name": "amount",
          "type": "u64",
          "index": false
        },
        {
          "name": "cliffTime",
          "type": "i64",
          "index": false
        },
        {
          "name": "frequency",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "SellEvent",
      "fields": [
        {
          "name": "seller",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "solReceived",
          "type": "u64",
          "index": false
        },
        {
          "name": "fee",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "ClaimEvent",
      "fields": [
        {
          "name": "owner",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "amount",
          "type": "u64",
          "index": false
        },
        {
          "name": "daysClaimed",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        },
        {
          "name": "fullyClaimed",
          "type": "bool",
          "index": false
        }
      ]
    },
    {
      "name": "GraduationReached",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solCollected",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensReserved",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "MigrationWithdrawEvent",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solWithdrawn",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensWithdrawn",
          "type": "u64",
          "index": false
        },
        {
          "name": "bot",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "Graduated",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "pool",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "lpMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "solToPool",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensToPool",
          "type": "u64",
          "index": false
        },
        {
          "name": "unsoldBurned",
          "type": "u64",
          "index": false
        },
        {
          "name": "reserveBurned",
          "type": "u64",
          "index": false
        },
        {
          "name": "platformFee",
          "type": "u64",
          "index": false
        },
        {
          "name": "raydiumFee",
          "type": "u64",
          "index": false
        },
        {
          "name": "lpAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    },
    {
      "name": "LiquidityLocked",
      "fields": [
        {
          "name": "mint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "pool",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "lpAmount",
          "type": "u64",
          "index": false
        },
        {
          "name": "creatorLp",
          "type": "u64",
          "index": false
        },
        {
          "name": "platformLp",
          "type": "u64",
          "index": false
        },
        {
          "name": "creatorFeeKey",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "platformFeeKey",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "rentLeftToPlatform",
          "type": "u64",
          "index": false
        },
        {
          "name": "timestamp",
          "type": "i64",
          "index": false
        }
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "NameTooLong",
      "msg": "Name too long"
    },
    {
      "code": 6001,
      "name": "SymbolTooLong",
      "msg": "Symbol too long"
    },
    {
      "code": 6002,
      "name": "UriTooLong",
      "msg": "URI too long"
    },
    {
      "code": 6003,
      "name": "Overflow",
      "msg": "Arithmetic overflow"
    },
    {
      "code": 6004,
      "name": "Underflow",
      "msg": "Arithmetic underflow"
    },
    {
      "code": 6005,
      "name": "ExceedsMaxBuy",
      "msg": "Exceeds max buy percentage"
    },
    {
      "code": 6006,
      "name": "SlippageExceeded",
      "msg": "Slippage exceeded"
    },
    {
      "code": 6007,
      "name": "AlreadyGraduated",
      "msg": "Token already graduated"
    },
    {
      "code": 6008,
      "name": "AlreadyMigrated",
      "msg": "Token already migrated"
    },
    {
      "code": 6009,
      "name": "TokensStillLocked",
      "msg": "Tokens still locked"
    },
    {
      "code": 6010,
      "name": "NothingToClaim",
      "msg": "Nothing to claim"
    },
    {
      "code": 6011,
      "name": "PlatformPaused",
      "msg": "Platform is paused"
    },
    {
      "code": 6012,
      "name": "TradeCooldown",
      "msg": "Trade cooldown active"
    },
    {
      "code": 6013,
      "name": "TooManyLocks",
      "msg": "Too many locks for this wallet"
    },
    {
      "code": 6014,
      "name": "InvalidWsolVault",
      "msg": "Invalid wSOL vault PDA"
    },
    {
      "code": 6015,
      "name": "NotGraduatedYet",
      "msg": "Token not yet graduated"
    },
    {
      "code": 6016,
      "name": "LocksStillActive",
      "msg": "Locks still active — wait for all users to claim"
    },
    {
      "code": 6017,
      "name": "InsufficientFunds",
      "msg": "Insufficient funds — curve balance too low"
    },
    {
      "code": 6018,
      "name": "VaultNotEmpty",
      "msg": "Vault still holds tokens — cannot close"
    },
    {
      "code": 6019,
      "name": "InvalidTokenIndex",
      "msg": "Invalid token index — dwe matche total_tokens_created"
    },
    {
      "code": 6020,
      "name": "MigrationDeadlineNotReached",
      "msg": "Migration deadline not reached — tann 48h apre graduation"
    },
    {
      "code": 6021,
      "name": "Unauthorized",
      "msg": "Caller not authorized"
    },
    {
      "code": 6022,
      "name": "InvalidFeeRecipient",
      "msg": "Invalid fee recipient"
    },
    {
      "code": 6023,
      "name": "UnauthorizedLock",
      "msg": "Unauthorized — not your lock"
    },
    {
      "code": 6024,
      "name": "InvalidMint",
      "msg": "Mint mismatch"
    },
    {
      "code": 6025,
      "name": "InvalidCreator",
      "msg": "Invalid creator or bonding curve"
    },
    {
      "code": 6026,
      "name": "MissingPlatformParams",
      "msg": "Platform params account [b\\params\\] missing or invalid"
    },
    {
      "code": 6027,
      "name": "InvalidBuyerTokenAccount",
      "msg": "Buyer token account is not the buyer's Token-2022 ATA for this mint"
    },
    {
      "code": 6028,
      "name": "ScheduleDecrease",
      "msg": "Lock duration and tranche interval can only increase (existing locks follow them)"
    },
    {
      "code": 6029,
      "name": "ScheduleTooLong",
      "msg": "Lock duration or tranche interval is longer than the platform allows"
    },
    {
      "code": 6030,
      "name": "ZeroBuy",
      "msg": "A buy must spend SOL and receive tokens"
    },
    {
      "code": 6031,
      "name": "InvalidDexVault",
      "msg": "dex_vault is not the PDA [b\\dex_vault\\, mint]"
    },
    {
      "code": 6032,
      "name": "InvalidJupiterLock",
      "msg": "Jupiter Lock program or lock base account is not the expected one"
    },
    {
      "code": 6033,
      "name": "GraduationTooSmall",
      "msg": "Curve SOL too small to pay graduation costs and seed the pool"
    },
    {
      "code": 6034,
      "name": "InvalidRaydiumAccount",
      "msg": "A Raydium account is not the expected one"
    },
    {
      "code": 6035,
      "name": "RaydiumPoolCreationOff",
      "msg": "Raydium has turned pool creation off for this AmmConfig"
    },
    {
      "code": 6036,
      "name": "RaydiumPoolFeeTooHigh",
      "msg": "Raydium's pool creation fee is above the program's ceiling"
    },
    {
      "code": 6037,
      "name": "NothingToLock",
      "msg": "No LP to lock"
    }
  ],
  "metadata": {
    "address": "Z8bHyKqWvQ92Fzj8x1YobwparvKozeMv5E8nS89Like"
  }
};
