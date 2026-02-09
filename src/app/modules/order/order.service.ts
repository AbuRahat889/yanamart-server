import { OrderStatus } from "@prisma/client";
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
  price: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: string;
  status?: OrderStatus;
}) => {
  // Validate that totalAmount = price + deliveryCharge
  const calculatedTotal = payload.price + payload.deliveryCharge;
  if (Math.abs(calculatedTotal - payload.totalAmount) > 0.01) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Total amount does not match price + delivery charge"
    );
  }

  const order = await prisma.order.create({
    data: payload,
  });

  return order;
};

const getOrderById = async (id: string) => {
  const order = await prisma.order.findUnique({
    where: { id },
  });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }

  return order;
};

const updateOrder = async (
  id: string,
  payload: {
    userName?: string;
    userPhoneNumber?: string;
    district?: string;
    address?: string;
    price?: number;
    deliveryCharge?: number;
    totalAmount?: number;
    paymentMethod?: string;
    status?: OrderStatus;
  }
) => {
  // Check if order exists
  const existingOrder = await prisma.order.findUnique({
    where: { id },
  });

  if (!existingOrder) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }

  // If price or deliveryCharge is being updated, validate totalAmount
  if (payload.price !== undefined || payload.deliveryCharge !== undefined) {
    const price = payload.price ?? existingOrder.price;
    const deliveryCharge = payload.deliveryCharge ?? existingOrder.deliveryCharge;
    const totalAmount = payload.totalAmount ?? existingOrder.totalAmount;
    const calculatedTotal = price + deliveryCharge;

    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Total amount does not match price + delivery charge"
      );
    }
  }

  const updatedOrder = await prisma.order.update({
    where: { id },
    data: payload,
  });

  return updatedOrder;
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
  updateOrder,
  deleteOrder,
  updateOrderStatus,
};
