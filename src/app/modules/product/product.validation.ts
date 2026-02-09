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
      .number({
        required_error: "Product price is required",
      })
      .positive("Product price must be positive"),
    discountPrice: z
      .number()
      .positive("Discount price must be positive")
      .optional(),
    productStock: z
      .number({
        required_error: "Product stock is required",
      })
      .int()
      .nonnegative("Product stock cannot be negative"),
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
      .number()
      .positive("Product price must be positive")
      .optional(),
    discountPrice: z
      .number()
      .positive("Discount price must be positive")
      .optional(),
    productStock: z
      .number()
      .int()
      .nonnegative("Product stock cannot be negative")
      .optional(),
  }),
});

export const ProductValidations = {
  createProductValidation,
  updateProductValidation,
};
