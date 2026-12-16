import mongoose from "mongoose";

const payneticsCustomerSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      enum: ["PAYNETICS"],
      default: "PAYNETICS",
      required: true,
    },

    customerType: {
      type: String,
      enum: ["INDIVIDUAL"],
      default: "INDIVIDUAL",
      required: true,
    },

    // ID of the user in your main backend.
    // We store it as a string because this service
    // does not own the main backend's User collection.
    internalUserId: {
      type: String,
      required: true,
      trim: true,
    },

    // Identifier returned by Paynetics.
    providerCustomerId: {
      type: String,
      default: null,
    },

    // Our microservice's onboarding workflow status.
    onboardingStatus: {
      type: String,
      enum: [
        "CREATED",
        "AML_CHECKED",
        "SUBMITTED",
        "PENDING_REVIEW",
        "ACTIVE",
        "REJECTED",
        "FAILED",
      ],
      default: "CREATED",
      required: true,
    },

    // Status received from Paynetics.
    providerStatus: {
      type: String,
      default: null,
    },

    amlCheckToken: {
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

    // Store a sanitized error, never credentials or sensitive PII.
    lastError: {
      code: { type: String, default: null },
      message: { type: String, default: null },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// One Paynetics customer mapping per internal user.
payneticsCustomerSchema.index(
  { provider: 1, internalUserId: 1 },
  { unique: true },
);

// Provider customer IDs must also be unique when present.
payneticsCustomerSchema.index(
  { provider: 1, providerCustomerId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerCustomerId: { $type: "string" },
    },
  },
);

const PayneticsCustomer = mongoose.model(
  "PayneticsCustomer",
  payneticsCustomerSchema,
);

export default PayneticsCustomer;
