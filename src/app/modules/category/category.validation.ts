import { z } from "zod";

const createCategoryValidation = z.object({
  body: z.object({
    categoryName: z
      .string({
        required_error: "Category name is required",
      })
      .min(1, "Category name cannot be empty"),
  }),
});

const updateCategoryValidation = z.object({
  body: z.object({
    categoryName: z.string().min(1, "Category name cannot be empty").optional(),
  }),
});

export const CategoryValidations = {
  createCategoryValidation,
  updateCategoryValidation,
};
