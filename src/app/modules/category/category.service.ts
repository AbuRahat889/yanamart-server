import httpStatus from "http-status";
import ApiError from "../../errors/ApiError";
import { paginationHelper } from "../../helpers/paginationHelper";
import { IPaginationOptions } from "../../interface/pagination.type";
import prisma from "../../lib/prisma";

const getAllCategories = async (
  options: IPaginationOptions & { search?: string },
) => {
  const { limit, page, skip } = paginationHelper.calculatePagination(options);
  const { search } = options;

  const whereCondition: any = {};

  // if (search) {
  //   whereCondition.categoryName = {
  //     contains: search,
  //     mode: "insensitive",
  //   };
  // }

  const categories = await prisma.category.findMany({
    where: whereCondition,
    orderBy: { createdAt: "desc" },
    take: limit,
    skip,
    select: {
      id: true,
      categoryName: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const totalCategories = await prisma.category.count({
    where: whereCondition,
  });

  return {
    meta: {
      page,
      limit,
      total: totalCategories,
      totalPages: Math.ceil(totalCategories / limit),
    },
    data: categories,
  };
};

const createCategory = async (payload: { categoryName: string }) => {
  // Check if category already exists
  const existingCategory = await prisma.category.findUnique({
    where: {
      categoryName: payload.categoryName,
    },
  });

  if (existingCategory) {
    throw new ApiError(httpStatus.CONFLICT, "Category already exists");
  }

  const category = await prisma.category.create({
    data: payload,
  });

  return category;
};

const getCategoryById = async (id: string) => {
  const category = await prisma.category.findUnique({
    where: {
      id,
    },
  });

  if (!category) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  return category;
};

const updateCategory = async (
  id: string,
  payload: {
    categoryName?: string;
  },
) => {
  // Check if category exists
  const existingCategory = await prisma.category.findUnique({
    where: {
      id,
    },
  });

  if (!existingCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  // If updating categoryName, check if new name already exists
  if (
    payload.categoryName &&
    payload.categoryName !== existingCategory.categoryName
  ) {
    const duplicateCategory = await prisma.category.findUnique({
      where: {
        categoryName: payload.categoryName,
      },
    });

    if (duplicateCategory) {
      throw new ApiError(httpStatus.CONFLICT, "Category name already exists");
    }
  }

  const updatedCategory = await prisma.category.update({
    where: {
      id,
    },
    data: payload,
  });

  return updatedCategory;
};

const deleteCategory = async (id: string) => {
  // Check if category exists
  const existingCategory = await prisma.category.findUnique({
    where: {
      id,
    },
  });

  if (!existingCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  const deletedCategory = await prisma.category.delete({
    where: {
      id,
    },
  });

  return deletedCategory;
};

export const CategoryServices = {
  getAllCategories,
  createCategory,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
