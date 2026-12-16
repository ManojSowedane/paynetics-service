import express from "express";
import { receivePayneticsWebhook } from "../../controllers/paynetics/webhook/webhook.controller.js";

const router = express.Router();

router.post("/", receivePayneticsWebhook);

export default router;
