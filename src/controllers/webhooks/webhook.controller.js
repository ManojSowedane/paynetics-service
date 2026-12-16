import { createHash } from "node:crypto";
import WebhookEvent from "../../../database/models/webhookEvent.model.js";
import logger from "#logger";

export const receivePayneticsWebhook = async (req, res, next) => {
  try {
    const payload = req.body;

    if (!payload || typeof payload.action !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook payload",
      });
    }

    const payloadHash = createHash("sha256").update(req.rawBody).digest("hex");

    const webhookEvent = await WebhookEvent.create({
      provider: "PAYNETICS",
      eventType: payload.action,
      payload,
      payloadHash,
      processingStatus: "RECEIVED",
    });

    logger.info(`Paynetics webhook received: ${payload.action}`, {
      requestId: req.requestId,
      webhookEventId: webhookEvent._id,
    });

    return res.status(200).json({
      success: true,
      message: "Webhook received",
    });
  } catch (error) {
    next(error);
  }
};
