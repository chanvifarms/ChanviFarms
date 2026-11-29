import express from "express";
import { addFood, listFood, deleteFood, updateFood } from "../controllers/foodController.js";
import multer from "multer"
import adminAuth from "../middleware/adminAuth.js"
import { imageUpload, isCloudinaryConfigured, handleUploadErrors } from "../utils/cloudinary.js"

const foodRouter = express.Router();

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, "uploads/")
    },
    filename: function(req, file, cb) {
        cb(null, Date.now() + file.originalname)
    }
})

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: function(req, file, cb) {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image files are allowed!'), false);
        }
        cb(null, true);
    }
})

// Hosted servers (Render) have a disk that is wiped on every deploy/restart,
// so product images must go to Cloudinary there. Local dev without
// Cloudinary keys still falls back to backend/uploads.
const isHosted = () => Boolean(process.env.RENDER) || process.env.NODE_ENV === "production";

// Cloudinary (memory upload) when configured; disk only for local dev.
// Non-multipart (JSON) requests pass straight through multer untouched.
const productImage = (req, res, next) => {
    if (!isCloudinaryConfigured() && isHosted() && req.is("multipart/form-data")) {
        return res.status(503).json({
            success: false,
            message: "Image uploads are not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
        });
    }
    const mw = isCloudinaryConfigured() ? imageUpload.single("image") : upload.single("image");
    mw(req, res, (err) => handleUploadErrors(err, req, res, next));
};

foodRouter.post("/add", adminAuth, productImage, addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/delete", adminAuth, deleteFood);
foodRouter.post("/update", adminAuth, productImage, updateFood);

export default foodRouter;
