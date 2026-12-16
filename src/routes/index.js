import { Router } from "express";

import customerRoutes from "./customer.routes.js";
import webhookRoutes from "./webhook.routes.js";
import accountRoutes from "./account.routes.js";

const router = Router();

router.use("/customers", customerRoutes);
router.use("/api/webhooks/paynetics", webhookRoutes);
router.use("/api/accounts", accountRoutes);

export default router;
