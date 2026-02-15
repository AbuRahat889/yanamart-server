import express from "express";
import { UserRole } from "@prisma/client";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { CategoryControllers } from "./category.controller";
import { CategoryValidations } from "./category.validation";
import parseBodyData from "../../middlewares/parseBodyData";
import { fileUploader } from "../../middlewares/multerFileUploader";

const router = express.Router();

// Get all categories (public or protected based on your needs)
router.get("/", CategoryControllers.getAllCategories);

// Get category by ID
router.get("/:id", CategoryControllers.getCategoryById);

// Create category (protected - only ADMIN can create)
router.post(
  "/",
  auth(UserRole.ADMIN),
  fileUploader.uploadProfileImage,
  parseBodyData,
  validateRequest(CategoryValidations.createCategoryValidation),
  CategoryControllers.createCategory,
);

// Update category (protected - only ADMIN can update)
router.patch(
  "/:id",
  auth(UserRole.ADMIN),
  fileUploader.uploadProfileImage,
  parseBodyData,
  validateRequest(CategoryValidations.updateCategoryValidation),
  CategoryControllers.updateCategory,
);

// Delete category (protected - only ADMIN can delete)
router.delete("/:id", auth(UserRole.ADMIN), CategoryControllers.deleteCategory);

export const CategoryRouters = router;
