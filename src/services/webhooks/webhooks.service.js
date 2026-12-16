import mongoose from "mongoose";
import WebhookEvent from "../../database/models/webhookEvent.model.js";
import { getPayneticsWebhookHandler } from "../../controllers/webhooks/webhook.handler.js";
import { AppError } from "../../shared/errors/app.error.js";

export const getPayneticsWebhookEvent = async (eventId) => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new AppError("Invalid webhook event ID", {
      statusCode: 400,
      errorCode: "INVALID_WEBHOOK_EVENT_ID",
    });
  }

  const webhookEvent = await WebhookEvent.findOne({
    _id: eventId,
    provider: "PAYNETICS",
  });

  if (!webhookEvent) {
    throw new AppError("Webhook event not found", {
      statusCode: 404,
      errorCode: "WEBHOOK_EVENT_NOT_FOUND",
    });
  }

  return webhookEvent;
};

export const processPayneticsWebhookEvent = async (eventId) => {
  const webhookEvent = await getPayneticsWebhookEvent(eventId);

  const handler = getPayneticsWebhookHandler(webhookEvent.eventType);

  if (!handler) {
    return {
      processed: false,
      reason: "NO_HANDLER_REGISTERED",
      eventType: webhookEvent.eventType,
    };
  }

  await WebhookEvent.updateOne(
    { _id: webhookEvent._id },
    { $set: { processingStatus: "PROCESSING" } },
  );

  try {
    await handler(webhookEvent.payload);

    await WebhookEvent.updateOne(
      { _id: webhookEvent._id },
      {
        $set: {
          processingStatus: "PROCESSED",
          processedAt: new Date(),
          processingError: null,
        },
      },
    );

    return {
      processed: true,
      eventType: webhookEvent.eventType,
    };
  } catch (error) {
    await WebhookEvent.updateOne(
      { _id: webhookEvent._id },
      {
        $set: {
          processingStatus: "FAILED",
          processingError: error.message,
        },
      },
    );

    throw error;
  }
};
