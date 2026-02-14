import express from "express";
import multer from "multer";
import { uploadImages } from "./upload.controller";

const uploadRoutes = express.Router();

// store files temporarily
const upload = multer({ dest: "uploads/" });

uploadRoutes.post("/upload", upload.array("files"), uploadImages);

export default uploadRoutes;
