import { Request, Response, NextFunction } from "express";
import fs from "fs";
import cloudinary from "../../config/cloudinary";

// Multiple files upload to Cloudinary
export const uploadMultipleToCloudinary = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Multer already processed the files
    const files = req.files as Express.Multer.File[]; // cast to array
    console.log("check files", files);

    if (!files || files.length === 0) return next();

    const uploadedUrls: string[] = [];

    for (const file of files) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "images",
      });

      uploadedUrls.push(result.secure_url);

      // Delete local file
      fs.unlinkSync(file.path);
    }

    // Attach Cloudinary URLs to req.body
    req.body.images = uploadedUrls;

    next();
  } catch (error) {
    next(error);
  }
};
