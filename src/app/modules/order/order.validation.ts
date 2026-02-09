import { z } from "zod";

const createOrderValidation = z.object({
  body: z.object({
    userName: z
      .string({
        required_error: "Username is required",
      })
      .min(1, "Username cannot be empty"),
    userPhoneNumber: z
      .string({
        required_error: "Phone number is required",
      })
      .min(10, "Phone number must be at least 10 digits"),
    district: z.string().optional(),
    address: z
      .string({
        required_error: "Address is required",
      })
      .min(5, "Address must be at least 5 characters"),
    price: z
      .number({
        required_error: "Price is required",
      })
      .positive("Price must be positive"),
    deliveryCharge: z
      .number({
        required_error: "Delivery charge is required",
      })
      .nonnegative("Delivery charge cannot be negative"),
    totalAmount: z
      .number({
        required_error: "Total amount is required",
      })
      .positive("Total amount must be positive"),
    paymentMethod: z
      .string({
        required_error: "Payment method is required",
      })
      .min(1, "Payment method cannot be empty"),
    status: z.enum(["PENDING", "COMPLETE", "CANCEL"]).optional(),
  }),
});

const updateOrderValidation = z.object({
  body: z.object({
    userName: z.string().min(1, "Username cannot be empty").optional(),
    userPhoneNumber: z
      .string()
      .min(10, "Phone number must be at least 10 digits")
      .optional(),
    district: z.string().optional(),
    address: z
      .string()
      .min(5, "Address must be at least 5 characters")
      .optional(),
    price: z.number().positive("Price must be positive").optional(),
    deliveryCharge: z
      .number()
      .nonnegative("Delivery charge cannot be negative")
      .optional(),
    totalAmount: z
      .number()
      .positive("Total amount must be positive")
      .optional(),
    paymentMethod: z
      .string()
      .min(1, "Payment method cannot be empty")
      .optional(),
    status: z.enum(["PENDING", "COMPLETE", "CANCEL"]).optional(),
  }),
});

export const OrderValidations = {
  createOrderValidation,
  updateOrderValidation,
};
