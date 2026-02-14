import express from "express";
import { UserRole } from "@prisma/client";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { ProductControllers } from "./product.controller";
import { ProductValidations } from "./product.validation";
import parseBodyData from "../../middlewares/parseBodyData";
import { fileUploader } from "../../middlewares/multerFileUploader";
import { uploadMultipleToCloudinary } from "../../middlewares/cloudinary";

const router = express.Router();

// Get all products
router.get("/", ProductControllers.getAllProducts);

// Product Reviews
router.get("/reviews", ProductControllers.getAllReviews);

// Get product by ID
router.get("/:id", ProductControllers.getProductById);
// get related products by product ID
router.get("/:id/related", ProductControllers.getRelatedProducts);

// Create product with images (ADMIN only)
router.post(
  "/",
  auth(UserRole.ADMIN),
  // fileUploader.uploadMultipleImage,
  fileUploader.uploadProfileImage, // Multer saves locally
  // uploadMultipleToCloudinary,
  parseBodyData,
  validateRequest(ProductValidations.createProductValidation),
  ProductControllers.createProduct,
);

// Update product with images (ADMIN only)
router.patch(
  "/:id",
  auth(UserRole.ADMIN),
  // fileUploader.uploadMultipleImage,
  // parseBodyData,
  validateRequest(ProductValidations.updateProductValidation),
  ProductControllers.updateProduct,
);

// Delete product (ADMIN only)
router.delete("/:id", auth(UserRole.ADMIN), ProductControllers.deleteProduct);

// Product Reviews
router.post("/:productId/reviews", ProductControllers.addReview);

router.get("/:productId/reviews", ProductControllers.getProductReviews);

router.patch(
  "/reviews/:id",
  auth(UserRole.ADMIN),
  ProductControllers.updateReviewStatus,
);

export const ProductRouters = router;
