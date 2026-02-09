import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../helpers/catchAsync";
import sendResponse from "../../helpers/sendResponse";
import { ProductServices } from "./product.service";
import { fileUploader } from "../../middlewares/fileUploader";

const getAllProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductServices.getAllProducts(req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Products fetched successfully",
    data: result,
  });
});

const createProduct = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const files = (req.files as any)?.productImage || [];

  // Upload files to DigitalOcean and collect URLs
  const imageUrls: string[] = [];
  if (files.length > 0) {
    const fileArray = Array.isArray(files) ? files : [files];
    for (const file of fileArray) {
      try {
        const uploadResult = await fileUploader.uploadToDigitalOcean(file);
        imageUrls.push(uploadResult.Location);
      } catch (error) {
        console.error("Image upload failed:", error);
        throw new Error(`Failed to upload image: ${file.originalname}`);
      }
    }
  }

  const result = await ProductServices.createProduct(payload, imageUrls);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Product created successfully",
    data: result,
  });
});

const getProductById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ProductServices.getProductById(id as string);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product fetched successfully",
    data: result,
  });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const payload = req.body;
  const files = (req.files as any)?.productImage || [];

  // Upload files to DigitalOcean and collect URLs
  const imageUrls: string[] = [];
  if (files.length > 0) {
    const fileArray = Array.isArray(files) ? files : [files];
    for (const file of fileArray) {
      try {
        const uploadResult = await fileUploader.uploadToDigitalOcean(file);
        imageUrls.push(uploadResult.Location);
      } catch (error) {
        console.error("Image upload failed:", error);
        throw new Error(`Failed to upload image: ${file.originalname}`);
      }
    }
  }

  const result = await ProductServices.updateProduct(
    id as string,
    payload,
    imageUrls,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product updated successfully",
    data: result,
  });
});

const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ProductServices.deleteProduct(id as string);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product deleted successfully",
    data: result,
  });
});

const addProductImage = catchAsync(async (req: Request, res: Response) => {
  const { productId } = req.params;
  const file = req.file;

  if (!file) {
    throw new Error("Image file is required");
  }

  // Upload file to DigitalOcean
  const uploadResult = await fileUploader.uploadToDigitalOcean(file);
  const imageUrl = uploadResult.Location;

  const result = await ProductServices.addProductImage(
    productId as string,
    imageUrl,
  );
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Product image added successfully",
    data: result,
  });
});

const deleteProductImage = catchAsync(async (req: Request, res: Response) => {
  const { imageId } = req.params;
  const result = await ProductServices.deleteProductImage(imageId as string);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Product image deleted successfully",
    data: result,
  });
});

const addReview = catchAsync(async (req: Request, res: Response) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;
  const result = await ProductServices.addReview(
    productId as string,
    rating,
    comment,
  );
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Review added successfully",
    data: result,
  });
});

const getProductReviews = catchAsync(async (req: Request, res: Response) => {
  const { productId } = req.params;
  const result = await ProductServices.getProductReviews(productId as string);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Reviews fetched successfully",
    data: result,
  });
});

export const ProductControllers = {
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
