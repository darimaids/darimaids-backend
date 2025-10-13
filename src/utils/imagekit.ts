import type { Request, Response, NextFunction } from "express";
import axios from "axios";
import fs from "fs";
import multer from "multer";
import ImageKit from "imagekit";
import path from "path";
import mime from "mime-types"; 
import FormData from "form-data";


if (!process.env.IMAGEKIT_PRIVATE_KEY) {
  throw new Error('IMAGEKIT_PRIVATE_KEY environment variable is required');
}



const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

export const imageUpload = multer({ storage }).array("images", 10);

export const imageKitUpload = async (req: Request, res: Response, next: NextFunction) => {
  // if (!req.files || req.files.length === 0 ) {
  //   return res.status(400).json({ message: "No images provided" });
  // }
  if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
  return res.status(400).json({ message: "No images provided" });
  }


  try {
    const uploadedImages = [];

    for (const file of req.files) {
      const formData = new FormData();
      formData.append("file", fs.createReadStream(file.path)); // raw binary
      formData.append("fileName", file.originalname);
      formData.append("folder", "/uploads");

      const response = await axios.post(
        "https://upload.imagekit.io/api/v1/files/upload",
        formData,
        {
          auth: {
            username: process.env.IMAGEKIT_PRIVATE_KEY!,
            password: "",
          },
          headers: formData.getHeaders(),
        }
      );

      fs.unlinkSync(file.path); // cleanup

      uploadedImages.push({
        url: response.data.url,
        fileId: response.data.fileId,
      });
    }

    req.uploadedImages = uploadedImages;
    next();
  } catch (error: any) {
    if (req.files) {
      req.files.forEach((file: any) => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
    }

    return res.status(error.response?.status || 500).json({
      message: "Image upload failed",
      error: error.response?.data || error.message,
    });
  }
};

