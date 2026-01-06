import { Router } from "express";
import {
  bulkCreateProducts,
  clearAllProducts,
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "../controllers/inventoryController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { inventoryValidation } from "../validators/inventoryValidation.js";

const router = Router();

router.use(authMiddleware);

router.get("/", getProducts);
router.post("/", validate(inventoryValidation.createProduct), createProduct);
router.post(
  "/bulk",
  validate(inventoryValidation.bulkCreate),
  bulkCreateProducts
);
router.put("/:id", validate(inventoryValidation.updateProduct), updateProduct);
router.delete(
  "/:id",
  validate(inventoryValidation.deleteProduct),
  deleteProduct
);
router.delete("/", clearAllProducts);

export default router;
