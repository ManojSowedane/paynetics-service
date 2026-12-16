import { Router } from "express";

import {
  performIndividualAmlCheckController,
  createIndividualCustomerController,
} from "../controllers/customers/customer.controller.js";

const router = Router();

router.post("/individual/aml-check", performIndividualAmlCheckController);
router.post("/individual/create", createIndividualCustomerController);

export default router;
