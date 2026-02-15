import { z } from "zod";

const createOrderValidation = z.object({
  body: z.object({
    userName: z
      .string({ required_error: "Username is required" })
      .min(1, "Username cannot be empty"),

    userPhoneNumber: z
      .string({ required_error: "Phone number is required" })
      .min(10, "Phone number must be at least 10 digits"),

    district: z.string().optional(),

    address: z
      .string({ required_error: "Address is required" })
      .min(5, "Address must be at least 5 characters"),

    deliveryCharge: z
      .number({ required_error: "Delivery charge is required" })
      .nonnegative("Delivery charge cannot be negative"),

    paymentMethod: z
      .string({ required_error: "Payment method is required" })
      .min(1, "Payment method cannot be empty"),

    transactionId: z.string().optional(),

    orderItems: z
      .array(
        z.object({
          productId: z
            .string({ required_error: "Product ID is required" })
            .min(1, "Product ID cannot be empty"),

          quantity: z
            .number({ required_error: "Quantity is required" })
            .int("Quantity must be an integer")
            .positive("Quantity must be greater than 0"),
          price: z
            .number({ required_error: "Price is required" })
            .positive("Price must be greater than 0"),
        }),
      )
      .min(1, "At least one order item is required"),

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
