import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      enum: ["PAYNETICS"],
      required: true,
      default: "PAYNETICS",
    },

    ownerType: {
      type: String,
      enum: ["INDIVIDUAL", "BUSINESS"],
      required: true,
    },

    internalUserId: {
      type: String,
      default: null,
    },

    internalBusinessId: {
      type: String,
      default: null,
    },

    providerAccountId: {
      type: String,
      default: null,
      trim: true,
    },

    currency: {
      type: String,
      uppercase: true,
      trim: true,
    },

    accountNumber: {
      type: String,
      default: null,
    },

    sortCode: {
      type: String,
      default: null,
    },

    iban: {
      type: String,
      default: null,
    },

    bic: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "DEACTIVATED", "TERMINATED"],
      default: "ACTIVE",
    },

    providerStatus: {
      type: String,
      default: null,
    },

    program: {
      type: String,
      default: null,
    },

    providerMerchantId: {
      type: String,
      default: null,
    },

    providerUserId: {
      type: String,
      default: null,
    },

    accountType: {
      type: String,
      default: null,
    },

    linkKey: {
      type: String,
      default: null,
    },

    isMain: {
      type: Boolean,
      default: false,
    },

    multicurrency: {
      type: Boolean,
      default: false,
    },

    balances: {
      type: [accountBalanceSchema],
      default: [],
    },

    lastRequestId: {
      type: String,
      default: null,
    },

    syncStatus: {
      type: String,
      enum: ["SYNCED", "PENDING", "FAILED"],
      default: "PENDING",
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },

    lastSyncError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const accountBalanceSchema = new mongoose.Schema(
  {
    accountNumber: {
      type: String,
      default: null,
    },
    available: {
      type: Number,
      default: 0,
    },
    blocked: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      uppercase: true,
      trim: true,
    },
    token: {
      type: String,
      default: null,
    },
    iban: {
      type: String,
      default: null,
    },
    sortCode: {
      type: String,
      default: null,
    },

    number: {
      type: String,
      default: null,
    },
    isMain: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

accountSchema.index(
  { provider: 1, providerAccountId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerAccountId: { $type: "string" },
    },
  },
);

accountSchema.index({
  provider: 1,
  ownerType: 1,
  internalUserId: 1,
});

accountSchema.index({
  provider: 1,
  ownerType: 1,
  internalBusinessId: 1,
});

// to ensure that only one of internalUserId or internalBusinessId is set based on ownerType
accountSchema.pre("validate", function () {
  if (this.ownerType === "INDIVIDUAL") {
    if (!this.internalUserId || this.internalBusinessId) {
      this.invalidate(
        "internalUserId",
        "Individual accounts must have only internalUserId",
      );
    }
  }

  if (this.ownerType === "BUSINESS") {
    if (!this.internalBusinessId || this.internalUserId) {
      this.invalidate(
        "internalBusinessId",
        "Business accounts must have only internalBusinessId",
      );
    }
  }
});

const Account = mongoose.model("Account", accountSchema);

export default Account;
