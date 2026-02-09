import express from "express";
import { UserRole } from "@prisma/client";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { ProductControllers } from "./product.controller";
import { ProductValidations } from "./product.validation";
import { fileUploader } from "../../middlewares/fileUploader";

const router = express.Router();

// Get all products
router.get("/", ProductControllers.getAllProducts);

// Get product by ID
router.get("/:id", ProductControllers.getProductById);

// Create product with images (ADMIN only)
router.post(
  "/",
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(ProductValidations.createProductValidation),
  ProductControllers.createProduct,
);

// Update product with images (ADMIN only)
router.patch(
  "/:id",
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(ProductValidations.updateProductValidation),
  ProductControllers.updateProduct,
);

// Delete product (ADMIN only)
router.delete("/:id", auth(UserRole.ADMIN), ProductControllers.deleteProduct);

// Product Images
router.post(
  "/:productId/images",
  auth(UserRole.ADMIN),
  fileUploader.uploadProductImage,
  ProductControllers.addProductImage,
);

router.delete(
  "/images/:imageId",
  auth(UserRole.ADMIN),
  ProductControllers.deleteProductImage,
);

// Product Reviews
router.post("/:productId/reviews", ProductControllers.addReview);

router.get("/:productId/reviews", ProductControllers.getProductReviews);

export const ProductRouters = router;
