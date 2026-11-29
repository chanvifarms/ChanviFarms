import foodModel from "../models/foodModel.js";
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import Order from '../models/orderModel.js';
import { uploadImage, deleteImage } from '../utils/cloudinary.js';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Images are either a Cloudinary URL (new) or a filename in /uploads (old)
const isRemote = (img) => /^https?:\/\//.test(img || '');

// Store an uploaded file: Cloudinary when the upload came in memory,
// otherwise (local dev disk storage) the saved filename.
const storeUploadedImage = async (file) => {
    if (file.buffer) {
        const { url, publicId } = await uploadImage(file.buffer, 'products');
        return { image: url, imagePublicId: publicId };
    }
    return { image: file.filename, imagePublicId: '' };
};

// Remove a product image from Cloudinary or local disk; never throws
const removeStoredImage = async (image, publicId) => {
    try {
        if (isRemote(image)) {
            await deleteImage(publicId);
        } else if (image) {
            const imagePath = path.join(__dirname, '../uploads', path.basename(image));
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }
    } catch (error) {
        console.error('Error deleting product image:', error.message);
    }
};

// Multipart forms send objects as JSON strings
const parseJsonField = (value) => {
    if (typeof value !== 'string') return value;
    try { return JSON.parse(value); } catch { return undefined; }
};

// Parse JSON fields from form data
const addFood = async (req, res) => {
    try {
        const { 
            name, 
            description,
            category, 
            status = 'in-stock'
        } = req.body;

        // Parse JSON strings into objects
        const prices = JSON.parse(req.body.prices || '{}');
        const marketPrices = JSON.parse(req.body.marketPrices || '{}');
        const quantityOptions = JSON.parse(req.body.quantityOptions || '{}');

        // Enhanced input validation
        if (!name?.trim() || !description?.trim() || !category?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, description, and category"
            });
        }

    if (!prices.g100 && !prices.g150 && !prices.g200 && !prices.g250 && !prices.g300 && !prices.g400 && !prices.g500 && !prices.kg1) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one price option"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an image for the food item"
            });
        }

        // Validate status
        const validStatuses = ['in-stock', 'out-of-stock', 'coming-soon'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status value"
            });
        }

        // Check for duplicate food items
        const existingFood = await foodModel.findOne({ 
            name: { $regex: new RegExp(`^${name}$`, 'i') } 
        });
        
        if (existingFood) {
            return res.status(400).json({
                success: false,
                message: "A food item with this name already exists"
            });
        }

        let stored;
        try {
            stored = await storeUploadedImage(req.file);
        } catch (error) {
            console.error('Product image upload failed:', error.message);
            return res.status(502).json({
                success: false,
                message: "Image upload failed. Please try again."
            });
        }
        const { image, imagePublicId } = stored;

        const food = new foodModel({
            name,
            description,
            prices,
            marketPrices,
            category,
            status,
            quantityOptions,
            image,
            imagePublicId
        });

        try {
            await food.save();
        } catch (error) {
            // Don't leave an orphaned upload behind
            await removeStoredImage(image, imagePublicId);
            throw error;
        }

        return res.status(201).json({
            success: true,
            message: "Food item added successfully",
            data: food
        });

    } catch (error) {
        console.error('Error adding food item:', error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while adding food item"
        });
    }
};

const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({})
            .select('-__v')
            .sort({ createdAt: -1 });

        // Ensure each food item has the required fields
        const processedFoods = foods.map(food => ({
            ...food.toObject(),
            prices: food.prices || { g100: 0, g150: 0, g200: 0, g250: 0, g300: 0, g400: 0, g500: 0, kg1: 0 },
            marketPrices: food.marketPrices || { g100: 0, g150: 0, g200: 0, g250: 0, g300: 0, g400: 0, g500: 0, kg1: 0 },
            quantityOptions: food.quantityOptions || { g100: false, g150: false, g200: false, g250: true, g300: false, g400: false, g500: false, kg1: false },
            status: food.status || 'in-stock'
        }));

        return res.json({
            success: true,
            data: processedFoods
        });

    } catch (error) {
        console.error('Error listing food:', error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching food list"
        });
    }
};

const deleteFood = async (req, res) => {
    try {
        const { id } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food item ID"
            });
        }

        const food = await foodModel.findById(id);
        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        // Check if the food item is referenced in any active orders
        const activeOrders = await Order.find({
            'items._id': id,
            status: { $in: ['pending', 'confirmed', 'packing', 'out-for-delivery'] }
        });

        if (activeOrders.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete food item as it exists in active orders"
            });
        }

        await foodModel.findByIdAndDelete(id);

        // Delete image (Cloudinary or local file) once the product is gone
        await removeStoredImage(food.image, food.imagePublicId);

        return res.json({
            success: true,
            message: "Food item deleted successfully"
        });

    } catch (error) {
        console.error('Error deleting food item:', error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while deleting food item"
        });
    }
};

const updateFood = async (req, res) => {
    try {
        const { id } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food item ID"
            });
        }

        const food = await foodModel.findById(id);
        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        // Only these fields can be edited; objects may arrive as JSON strings (multipart)
        const updates = {};
        for (const key of ['name', 'description', 'category', 'status']) {
            if (typeof req.body[key] === 'string' && req.body[key].trim()) updates[key] = req.body[key].trim();
        }
        for (const key of ['prices', 'marketPrices', 'quantityOptions']) {
            const value = parseJsonField(req.body[key]);
            if (value && typeof value === 'object') updates[key] = value;
        }

        // New image: upload first, swap it in, then remove the old one
        if (req.file) {
            try {
                Object.assign(updates, await storeUploadedImage(req.file));
            } catch (error) {
                console.error('Product image upload failed:', error.message);
                return res.status(502).json({
                    success: false,
                    message: "Image upload failed. Please try again."
                });
            }
        }

        let updatedFood;
        try {
            updatedFood = await foodModel.findByIdAndUpdate(
                id,
                { $set: updates },
                { new: true, runValidators: true }
            );
        } catch (error) {
            if (req.file) await removeStoredImage(updates.image, updates.imagePublicId);
            throw error;
        }

        if (req.file) await removeStoredImage(food.image, food.imagePublicId);

        return res.json({
            success: true,
            message: "Food item updated successfully",
            data: updatedFood
        });

    } catch (error) {
        console.error('Error updating food item:', error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while updating food item"
        });
    }
};

export { addFood, listFood, deleteFood, updateFood };