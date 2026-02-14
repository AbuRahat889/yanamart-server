import httpStatus from "http-status";
import ApiError from "../../errors/ApiError";
import { paginationHelper } from "../../helpers/paginationHelper";
import { IPaginationOptions } from "../../interface/pagination.type";
import prisma from "../../lib/prisma";
import { fileUploader } from "../../middlewares/multerFileUploader";
import cloudinary from "../../../config/cloudinary";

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

const createProduct = async (payload: any, files: Express.Multer.File[]) => {
  // Verify category exists
  const categoryExists = await prisma.category.findUnique({
    where: { id: payload.productCategory },
  });

  if (!categoryExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }
  // Upload files to DigitalOcean and collect URLs
  const uploadedUrls: string[] = [];

  if (files && files.length > 0) {
    for (const file of files) {
      try {
        const result = await cloudinary.uploader.upload(file.path);
        console.log("check", result);

        uploadedUrls.push(result.secure_url);
      } catch (error) {
        console.error("Image upload failed:", error);
        throw new ApiError(
          httpStatus.INTERNAL_SERVER_ERROR,
          `Failed to upload image: ${file.originalname}`,
        );
      }
    }
  }

  // console.log(uploadedUrls);

  // Create the product
  const product = await prisma.product.create({
    data: {
      productName: payload.productName,
      productCategory: payload.productCategory,
      productDescription: payload.productDescription,
      productPrice: payload.productPrice,
      discountPrice: payload.discountPrice,
      productStock: payload.productStock,
      productImages: uploadedUrls,
    },
    include: {
      category: {
        select: {
          id: true,
          categoryName: true,
        },
      },
    },
  });

  return product;
};

const getProductById = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: {
        select: {
          id: true,
          categoryName: true,
        },
      },
    },
  });

  if (!product) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  return product;
};

const getRelatedProducts = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { productCategory: true },
  });

  if (!product) throw new ApiError(httpStatus.NOT_FOUND, "Product not found");

  // Find other products in the same category (exclude current product)
  const related = await prisma.product.findMany({
    where: {
      productCategory: product.productCategory,
      NOT: { id: productId },
    },
    take: 10, // limit how many related products you want
    orderBy: { createdAt: "desc" },
  });

  return related;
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
    productImages?: string[];
  },
  // files?: Express.Multer.File[],
) => {
  // Check if product exists
  const existingProduct = await prisma.product.findUnique({
    where: { id },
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

  // Upload new files to DigitalOcean and collect URLs
  // const imageUrls: string[] = [];
  // if (files && files.length > 0) {
  //   for (const file of files) {
  //     try {
  //       const uploadResult = await fileUploader.uploadToDigitalOcean(file);
  //       imageUrls.push(uploadResult.Location);
  //     } catch (error) {
  //       console.error("Image upload failed:", error);
  //       throw new ApiError(
  //         httpStatus.INTERNAL_SERVER_ERROR,
  //         `Failed to upload image: ${file.originalname}`,
  //       );
  //     }
  //   }
  // }

  // Prepare update data
  const updateData: any = { ...payload };

  // If new images were uploaded, replace the old ones
  // If you want to append instead of replace, use: [...existingProduct.productImages, ...imageUrls]

  // if (imageUrls.length > 0) {
  //   updateData.productImages = imageUrls;
  // }

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: updateData,
    include: {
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

const addReview = async (
  productId: string,
  rating: number,
  title: string,
  comment?: string,
  userEmail?: string,
  userName?: string,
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
      title: title,
      comment,
      userEmail: userEmail || "anonymous",
      userName: userName || "Anonymous User",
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

// Get reviews for a product along with star summary
const getAllReviews = async (options: IPaginationOptions) => {
  const { limit, page, skip } = paginationHelper.calculatePagination(options);

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    skip,
    include: {
      product: {
        select: {
          id: true,
          productName: true,
        },
      },
    },
  });

  const totalReviews = await prisma.review.count();

  return {
    meta: {
      page,
      limit,
      total: totalReviews,
      totalPages: Math.ceil(totalReviews / limit),
    },
    data: reviews,
  };
};

const getProductReviews = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  // Fetch all reviews
  const reviews = await prisma.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
  });

  // Count reviews by star
  const starCounts = await Promise.all(
    [5, 4, 3, 2, 1].map(async (star) => {
      const count = await prisma.review.count({
        where: { productId, rating: star },
      });
      return { star, count };
    }),
  );

  // Transform into object
  const starSummary = starCounts.reduce(
    (acc, item) => {
      acc[`${item.star}Star`] = item.count;
      return acc;
    },
    {} as Record<string, number>,
  );

  return {
    reviews,
    starSummary, // e.g., { "5Star": 10, "4Star": 1, ... }
  };
};

const updateReviewStatus = async (id: string, payload: { status: any }) => {
  const review = await prisma.review.findUnique({
    where: { id },
  });

  if (!review) {
    throw new ApiError(httpStatus.NOT_FOUND, "Review not found");
  }

  const updatedReview = await prisma.review.update({
    where: { id },
    data: {
      status: payload.status,
    },
  });

  return updatedReview;
};

export const ProductServices = {
  getAllProducts,
  createProduct,
  getProductById,
  getRelatedProducts,
  updateProduct,
  deleteProduct,
  addReview,
  getAllReviews,
  getProductReviews,
  updateReviewStatus,
};
