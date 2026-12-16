import mongoose from "mongoose";

const businessSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      enum: ["PAYNETICS"],
      default: "PAYNETICS",
      required: true,
    },

    internalBusinessId: {
      type: String,
      required: true,
      trim: true,
    },

    providerBusinessId: {
      type: String,
      default: null,
      trim: true,
    },

    providerUserId: {
      type: String,
      default: null,
      trim: true,
    },

    providerMerchantId: {
      type: String,
      default: null,
      trim: true,
    },

    onboardingStatus: {
      type: String,
      enum: [
        "CREATED",
        "SUBMITTED",
        "PENDING_REVIEW",
        "ACTIVE",
        "REJECTED",
        "FAILED",
      ],
      default: "CREATED",
    },

    providerStatus: {
      type: String,
      default: null,
    },

    lastRequestId: {
      type: String,
      default: null,
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

businessSchema.index({ provider: 1, internalBusinessId: 1 }, { unique: true });

businessSchema.index(
  { provider: 1, providerUserId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerUserId: { $type: "string" },
    },
  },
);

businessSchema.index(
  { provider: 1, providerMerchantId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerMerchantId: { $type: "string" },
    },
  },
);

const Business = mongoose.model("Business", businessSchema);

export default Business;
