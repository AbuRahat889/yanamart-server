import express from "express";
import { UserRole } from "@prisma/client";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { OrderControllers } from "./order.controller";
import { OrderValidations } from "./order.validation";

const router = express.Router();

// Get all orders (ADMIN only)
router.get("/", auth(UserRole.ADMIN), OrderControllers.getAllOrders);

// Get order by ID
router.get("/:id", OrderControllers.getOrderById);

// Create order (PUBLIC)
router.post(
  "/",
  validateRequest(OrderValidations.createOrderValidation),
  OrderControllers.createOrder,
);

// Update order (ADMIN only)
router.patch(
  "/:id",
  auth(UserRole.ADMIN),
  validateRequest(OrderValidations.updateOrderValidation),
  OrderControllers.updateOrder,
);

// Update order status (ADMIN only)
router.patch(
  "/:id/status",
  auth(UserRole.ADMIN),
  OrderControllers.updateOrderStatus,
);

// Delete order (ADMIN only)
router.delete(
  "/:id",
  auth(UserRole.ADMIN),
  OrderControllers.deleteOrder,
);

export const OrderRouters = router;
