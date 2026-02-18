import { OrderStatus, PaymentMethod } from "@prisma/client";
import httpStatus from "http-status";
import ApiError from "../../errors/ApiError";
import { paginationHelper } from "../../helpers/paginationHelper";
import { IPaginationOptions } from "../../interface/pagination.type";
import prisma from "../../lib/prisma";

interface IOrderFilters extends IPaginationOptions {
  search?: string;
  status?: OrderStatus;
  sortBy?: "newest" | "oldest";
}

const getAllOrders = async (filters: IOrderFilters) => {
  const { limit, page, skip } = paginationHelper.calculatePagination(filters);
  const { search, status, sortBy } = filters;

  const whereCondition: any = {};

  // Filter by search term (username or phone number)
  if (search) {
    whereCondition.OR = [
      {
        userName: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        userPhoneNumber: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  // Filter by status
  if (status) {
    whereCondition.status = status;
  }

  // Determine sort order
  let orderBy: any = { createdAt: "desc" };

  if (sortBy === "newest") {
    orderBy = { createdAt: "desc" };
  } else if (sortBy === "oldest") {
    orderBy = { createdAt: "asc" };
  }

  const orders = await prisma.order.findMany({
    where: whereCondition,
    orderBy,
    take: limit,
    skip,

    include: {
      _count: {
        select: {
          orderItems: true, // ⭐ item count
        },
      },
    },
  });

  const totalOrders = await prisma.order.count({
    where: whereCondition,
  });

  return {
    meta: {
      page,
      limit,
      total: totalOrders,
      totalPages: Math.ceil(totalOrders / limit),
    },
    data: orders,
  };
};

const createOrder = async (payload: {
  userName: string;
  userPhoneNumber: string;
  district?: string;
  address: string;
  deliveryCharge: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  orderItems: {
    productId: string;
    quantity: number;
    price: number;
  }[];
}) => {
  const {
    userName,
    userPhoneNumber,
    district,
    address,
    deliveryCharge,
    paymentMethod,
    transactionId,
    orderItems,
  } = payload;

  if (!orderItems || orderItems.length === 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Order items are required");
  }

  return await prisma.$transaction(async (tx) => {
    // 🔥 Fetch products
    const productIds = orderItems.map((item) => item.productId);

    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
    });

    let productTotal = 0;

    const formattedOrderItems = orderItems.map((item) => {
      const product = products.find((p) => p.id === item.productId);

      if (!product) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          `Product not found: ${item.productId}`,
        );
      }

      // ⭐ STOCK VALIDATION
      if (product.productStock < item.quantity) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Insufficient stock for ${product.productName}`,
        );
      }

      const itemTotal = product.productPrice * item.quantity;
      productTotal += itemTotal;

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: product.productPrice,
        productImages: product.productImages,
      };
    });

    const totalAmount = productTotal + deliveryCharge;

    if (paymentMethod === "BKASH" && !transactionId) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Transaction ID is required for BKASH payment",
      );
    }

    // 🔥 CREATE ORDER
    const order = await tx.order.create({
      data: {
        userName,
        userPhoneNumber,
        district,
        address,
        deliveryCharge,
        totalAmount,
        paymentMethod,
        transactionId,
        orderItems: {
          create: formattedOrderItems,
        },
      },
      include: {
        orderItems: true,
      },
    });

    // UPDATE STOCK
    await Promise.all(
      orderItems.map((item) =>
        tx.product.update({
          where: { id: item.productId },
          data: {
            productStock: {
              decrement: item.quantity,
            },
          },
        }),
      ),
    );

    return order;
  });
};

const getOrderById = async (id: string) => {
  const order = await prisma.order.findUnique({
    where: { id },
  });

  const orderItems = await prisma.orderItems.findMany({
    where: { orderId: id },
  });

  if (order) {
    return { ...order, orderItems };
  }

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }

  return order;
};

const deleteOrder = async (id: string) => {
  // Check if order exists
  const existingOrder = await prisma.order.findUnique({
    where: { id },
  });

  if (!existingOrder) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }

  const deletedOrder = await prisma.order.delete({
    where: { id },
  });

  return deletedOrder;
};

const updateOrderStatus = async (id: string, status: OrderStatus) => {
  // Check if order exists
  const existingOrder = await prisma.order.findUnique({
    where: { id },
  });

  if (!existingOrder) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }

  const updatedOrder = await prisma.order.update({
    where: { id },
    data: { status },
  });

  return updatedOrder;
};

export const OrderServices = {
  getAllOrders,
  createOrder,
  getOrderById,
  deleteOrder,
  updateOrderStatus,
};
