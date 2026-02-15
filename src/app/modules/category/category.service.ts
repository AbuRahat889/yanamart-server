import httpStatus from "http-status";
import ApiError from "../../errors/ApiError";
import { paginationHelper } from "../../helpers/paginationHelper";
import { IPaginationOptions } from "../../interface/pagination.type";
import prisma from "../../lib/prisma";
import { fileUploader } from "../../middlewares/fileUploader";
import cloudinary from "../../../config/cloudinary";

const getAllCategories = async (
  options: IPaginationOptions & { search?: string },
) => {
  const { limit, page, skip } = paginationHelper.calculatePagination(options);
  // const { search } = options;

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
      categoryImage: true,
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

const createCategory = async (payload: any, files?: Express.Multer.File[]) => {
  // Check if category already exists
  const existingCategory = await prisma.category.findUnique({
    where: {
      categoryName: payload.categoryName,
    },
  });

  if (existingCategory) {
    throw new ApiError(httpStatus.CONFLICT, "Category already exists");
  }

  let imageUrl: string[] = [];

  // if (file) {
  //   try {
  //     const uploadResult = await fileUploader.uploadToDigitalOcean(file);
  //     imageUrl = uploadResult.Location;
  //   } catch (error) {
  //     console.error("Image upload failed:", error);
  //     throw new ApiError(
  //       httpStatus.INTERNAL_SERVER_ERROR,
  //       `Failed to upload image: ${file.originalname}`,
  //     );
  //   }
  // }

  if (files && files.length > 0) {
    for (const file of files) {
      try {
        const result = await cloudinary.uploader.upload(file.path);
        imageUrl.push(result.secure_url);
      } catch (error) {
        console.error("Image upload failed:", error);
        throw new ApiError(
          httpStatus.INTERNAL_SERVER_ERROR,
          `Failed to upload image: ${file.originalname}`,
        );
      }
    }
  }

  const category = await prisma.category.create({
    data: {
      categoryName: payload.categoryName,
      categoryImage: imageUrl,
    },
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
  payload: { categoryName?: string },
  file?: Express.Multer.File,
) => {
  const existingCategory = await prisma.category.findUnique({
    where: { id },
  });

  if (!existingCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  let imageUrl: string[] | null = existingCategory.categoryImage;

  // Normalize category name
  if (payload.categoryName) {
    payload.categoryName = payload.categoryName.trim();
  }

  // Check duplicate name
  if (
    payload.categoryName &&
    payload.categoryName !== existingCategory.categoryName
  ) {
    const duplicateCategory = await prisma.category.findUnique({
      where: { categoryName: payload.categoryName },
    });

    if (duplicateCategory) {
      throw new ApiError(httpStatus.CONFLICT, "Category name already exists");
    }
  }

  // Upload new image
  if (file) {
    try {
      const result = await cloudinary.uploader.upload(file.path);
      imageUrl.push(result.secure_url);
    } catch (error) {
      console.error("Image upload failed:", error);
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        `Failed to upload image: ${file.originalname}`,
      );
    }
  }

  const updatedCategory = await prisma.category.update({
    where: { id },
    data: {
      ...payload,
      categoryImage: imageUrl,
    },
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
