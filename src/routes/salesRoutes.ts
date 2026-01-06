import { Router } from "express";
import {
  getSalesHistory,
  getTodaySales,
  logSale,
} from "../controllers/salesController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { salesValidation } from "../validators/salesValidation.js";

const router = Router();

router.post("/", authMiddleware, validate(salesValidation.logSale), logSale);
router.get("/today", authMiddleware, getTodaySales);
router.get(
  "/history",
  authMiddleware,
  validate(salesValidation.getSalesHistory),
  getSalesHistory
);

export default router;
