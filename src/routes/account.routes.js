import express from "express";

import {
  createAccountController,
  getAccountController,
  listAccountsController,
  updateAccountStatusController,
  terminateAccountController,
} from "../controllers/accounts/account.controller.js";

const router = express.Router();

router.post("/", createAccountController);
router.get("/", listAccountsController);
router.get("/:accountToken", getAccountController);
router.put("/:accountToken/status", updateAccountStatusController);
router.delete("/:accountToken", terminateAccountController);

export default router;
