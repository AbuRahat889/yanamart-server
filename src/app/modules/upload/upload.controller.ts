import { Request, Response } from "express";
import cloudinary from "../../../config/cloudinary";
import { UploadedImage, UploadResponse } from "../../interface/upload.types";

export const uploadImages = async (
  req: Request,
  res: Response<UploadResponse>,
) => {
  try {
    if (!req.files || !(req.files instanceof Array)) {
      return res.status(400).json({
        success: false,
        message: "No files uploaded",
      });
    }

    const uploadedImages: UploadedImage[] = [];

    for (const file of req.files) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "express_uploads",
      });

      uploadedImages.push({
        url: result.secure_url,
        // public_id: result.public_id,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Images uploaded successfully",
      data: uploadedImages,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
