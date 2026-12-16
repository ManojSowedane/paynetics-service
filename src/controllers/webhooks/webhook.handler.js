const payneticsWebhookHandlers = {};

export const registerPayneticsWebhookHandler = (eventType, handler) => {
  if (!eventType || typeof eventType !== "string") {
    throw new Error("Invalid webhook event type");
  }

  if (typeof handler !== "function") {
    throw new Error("Webhook handler must be a function");
  }

  if (payneticsWebhookHandlers[eventType]) {
    throw new Error(`Handler already registered for event: ${eventType}`);
  }

  payneticsWebhookHandlers[eventType] = handler;
};

export const getPayneticsWebhookHandler = (eventType) => {
  return payneticsWebhookHandlers[eventType] ?? null;
};
