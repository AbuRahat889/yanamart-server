import { paginationHelper } from "../../helpers/paginationHelper";
import { IPaginationOptions } from "../../interface/pagination.type";
import prisma from "../../lib/prisma";
import httpStatus from "http-status";
import ApiError from "../../errors/ApiError";
import { deleteFromS3ByUrl } from "../../lib/deleteFromS3ByUrl";
import { fileUploader } from "../../middlewares/fileUploader";

interface IProductFilters extends IPaginationOptions {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?:
    | "newest"
    | "oldest"
    | "priceLow"
    | "priceHigh"
    | "ratingHigh"
    | "biggestDiscount";
}

const getAllProducts = async (filters: IProductFilters) => {
  const { limit, page, skip } = paginationHelper.calculatePagination(filters);
  const { search, category, minPrice, maxPrice, sortBy } = filters;

  const whereCondition: any = {};

  // Filter by search term
  if (search) {
    whereCondition.OR = [
      {
        productName: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        productDescription: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  // Filter by category
  if (category) {
    whereCondition.productCategory = category;
  }

  // Filter by price range
  if (minPrice !== undefined || maxPrice !== undefined) {
    whereCondition.productPrice = {};
    if (minPrice !== undefined) {
      whereCondition.productPrice.$gte = minPrice;
    }
    if (maxPrice !== undefined) {
      whereCondition.productPrice.$lte = maxPrice;
    }
  }

  // Determine sort order
  let orderBy: any = { createdAt: "desc" };

  if (sortBy === "newest") {
    orderBy = { createdAt: "desc" };
  } else if (sortBy === "oldest") {
    orderBy = { createdAt: "asc" };
  } else if (sortBy === "priceLow") {
    orderBy = { productPrice: "asc" };
  } else if (sortBy === "priceHigh") {
    orderBy = { productPrice: "desc" };
  } else if (sortBy === "ratingHigh") {
    orderBy = { rating: "desc" };
  } else if (sortBy === "biggestDiscount") {
    // For biggest discount, we need to calculate discount percentage
    // Since Prisma doesn't support complex calculations, we'll sort by discountPrice descending
    orderBy = { discountPrice: "desc" };
  }

  const products = await prisma.product.findMany({
    where: whereCondition,
    orderBy,
    take: limit,
    skip,
    include: {
      productImages: true,
      category: {
        select: {
          id: true,
          categoryName: true,
        },
      },
    },
  });

  const totalProducts = await prisma.product.count({
    where: whereCondition,
  });

  return {
    meta: {
      page,
      limit,
      total: totalProducts,
      totalPages: Math.ceil(totalProducts / limit),
    },
    data: products,
  };
};

const createProduct = async (
  payload: {
    productName: string;
    productCategory: string;
    productDescription: string;
    productPrice: number;
    discountPrice?: number;
    productStock: number;
  },
  imageUrls: string[] = [],
) => {
  // Verify category exists
  const categoryExists = await prisma.category.findUnique({
    where: { id: payload.productCategory },
  });

  if (!categoryExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  // Create the product
  const product = await prisma.product.create({
    data: payload,
    include: {
      productImages: true,
      category: {
        select: {
          id: true,
          categoryName: true,
        },
      },
    },
  });

  // Create product images if URLs are provided
  if (imageUrls.length > 0) {
    const createdImages = await Promise.all(
      imageUrls.map((imageUrl) =>
        prisma.productImage.create({
          data: {
            productId: product.id,
            imageUrl,
          },
        }),
      ),
    );

    product.productImages = createdImages;
  }

  return product;
};

const getProductById = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      productImages: true,
      category: {
        select: {
          id: true,
          categoryName: true,
        },
      },
      reviews: true,
    },
  });

  if (!product) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  return product;
};

const updateProduct = async (
  id: string,
  payload: {
    productName?: string;
    productCategory?: string;
    productDescription?: string;
    productPrice?: number;
    discountPrice?: number;
    productStock?: number;
  },
  imageUrls: string[] = [],
) => {
  // Check if product exists
  const existingProduct = await prisma.product.findUnique({
    where: { id },
    include: { productImages: true },
  });

  if (!existingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  // Verify category exists if being updated
  if (payload.productCategory) {
    const categoryExists = await prisma.category.findUnique({
      where: { id: payload.productCategory },
    });

    if (!categoryExists) {
      throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
    }
  }

  // If new images are provided, delete old ones and add new ones
  if (imageUrls.length > 0) {
    // Delete old product images
    await prisma.productImage.deleteMany({
      where: { productId: id },
    });

    // Create new product images
    const createdImages = await Promise.all(
      imageUrls.map((imageUrl) =>
        prisma.productImage.create({
          data: {
            productId: id,
            imageUrl,
          },
        }),
      ),
    );

    existingProduct.productImages = createdImages;
  }

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: payload,
    include: {
      productImages: true,
      category: {
        select: {
          id: true,
          categoryName: true,
        },
      },
    },
  });

  return updatedProduct;
};

const deleteProduct = async (id: string) => {
  // Check if product exists
  const existingProduct = await prisma.product.findUnique({
    where: { id },
  });

  if (!existingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  const deletedProduct = await prisma.product.delete({
    where: { id },
  });

  return deletedProduct;
};

const addProductImage = async (productId: string, imageUrl: string) => {
  // Check if product exists
  const existingProduct = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!existingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  const productImage = await prisma.productImage.create({
    data: {
      productId,
      imageUrl,
    },
  });

  return productImage;
};

const deleteProductImage = async (imageId: string) => {
  const image = await prisma.productImage.findUnique({
    where: { id: imageId },
  });

  if (!image) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product image not found");
  }

  const deletedImage = await prisma.productImage.delete({
    where: { id: imageId },
  });

  return deletedImage;
};

const addReview = async (
  productId: string,
  rating: number,
  comment?: string,
) => {
  // Check if product exists
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      reviews: true,
    },
  });

  if (!product) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  if (rating < 1 || rating > 5) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Rating must be between 1 and 5",
    );
  }

  const review = await prisma.review.create({
    data: {
      productId,
      rating,
      comment,
    },
  });

  // Calculate average rating
  const allReviews = [...product.reviews, { rating } as any];
  const averageRating =
    allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

  // Update product rating and totalReviews
  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: Math.round(averageRating * 100) / 100,
      totalReviews: allReviews.length,
    },
  });

  return review;
};

const getProductReviews = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  const reviews = await prisma.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
  });

  return reviews;
};

export const ProductServices = {
  getAllProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
  addProductImage,
  deleteProductImage,
  addReview,
  getProductReviews,
};
