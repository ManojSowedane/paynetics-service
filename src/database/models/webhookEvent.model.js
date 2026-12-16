import mongoose from "mongoose";

const webhookEventSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      enum: ["PAYNETICS"],
      required: true,
    },

    eventType: {
      type: String,
      required: true,
    },

    providerEventId: {
      type: String,
      default: null,
    },

    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    payloadHash: {
      type: String,
      required: true,
    },

    processingStatus: {
      type: String,
      enum: ["RECEIVED", "PROCESSING", "PROCESSED", "FAILED"],
      default: "RECEIVED",
    },

    receivedAt: {
      type: Date,
      default: Date.now,
    },

    processedAt: {
      type: Date,
      default: null,
    },

    processingError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

webhookEventSchema.index({ provider: 1, payloadHash: 1 });

const WebhookEvent = mongoose.model("WebhookEvent", webhookEventSchema);

export default WebhookEvent;
