import { z } from "zod";

const createOrderValidation = z.object({
  body: z.object({
    userName: z
      .string({
        required_error: "User name is required",
      })
      .min(1, "User name cannot be empty"),
    userPhoneNumber: z
      .string({
        required_error: "User phone number is required",
      })
      .min(1, "Phone number cannot be empty"),
    district: z.string().optional(),
    address: z
      .string({
        required_error: "Address is required",
      })
      .min(1, "Address cannot be empty"),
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
    paymentMethod: z
      .string({
        required_error: "Payment method is required",
      })
      .min(1, "Payment method cannot be empty"),
  }),
});

const updateOrderValidation = z.object({
  body: z.object({
    userName: z.string().min(1, "User name cannot be empty").optional(),
    userPhoneNumber: z
      .string()
      .min(1, "Phone number cannot be empty")
      .optional(),
    district: z.string().optional(),
    address: z.string().min(1, "Address cannot be empty").optional(),
    price: z.number().positive("Price must be positive").optional(),
    deliveryCharge: z
      .number()
      .nonnegative("Delivery charge cannot be negative")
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
