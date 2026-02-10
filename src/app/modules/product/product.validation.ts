import { z } from "zod";

const createProductValidation = z.object({
  body: z.object({
    productName: z
      .string({
        required_error: "Product name is required",
      })
      .min(1, "Product name cannot be empty"),
    productCategory: z.string({
      required_error: "Product category is required",
    }),
    productDescription: z
      .string({
        required_error: "Product description is required",
      })
      .min(1, "Product description cannot be empty"),
    productPrice: z
      .union([z.number(), z.string()])
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val > 0, {
        message: "Product price must be a positive number",
      }),
    discountPrice: z
      .union([z.number(), z.string()])
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val > 0, {
        message: "Discount price must be a positive number",
      })
      .optional(),
    productStock: z
      .union([z.number(), z.string()])
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && Number.isInteger(val) && val >= 0, {
        message: "Product stock must be a non-negative integer",
      }),
    productImages: z.array(z.string().url("Invalid image URL")).optional(),
  }),
});

const updateProductValidation = z.object({
  body: z.object({
    productName: z.string().min(1, "Product name cannot be empty").optional(),
    productCategory: z.string().optional(),
    productDescription: z
      .string()
      .min(1, "Product description cannot be empty")
      .optional(),
    productPrice: z
      .union([z.number(), z.string()])
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val > 0, {
        message: "Product price must be a positive number",
      })
      .optional(),
    discountPrice: z
      .union([z.number(), z.string()])
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val > 0, {
        message: "Discount price must be a positive number",
      })
      .optional(),
    productStock: z
      .union([z.number(), z.string()])
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && Number.isInteger(val) && val >= 0, {
        message: "Product stock must be a non-negative integer",
      })
      .optional(),
  }),
});

export const ProductValidations = {
  createProductValidation,
  updateProductValidation,
};
