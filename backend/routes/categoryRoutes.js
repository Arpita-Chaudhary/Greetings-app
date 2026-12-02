import express from 'express';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all greeting categories
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ createdAt: 1 });
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/categories/:id
// @desc    Get a single category by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID format.',
      });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/categories
// @desc    Create a new greeting category (Admin only)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, slug, description, emoji, tintColor, accentColor, isPopular } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    const existing = await Category.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists.',
      });
    }

    const category = await Category.create({
      name,
      slug,
      description,
      emoji,
      tintColor,
      accentColor,
      isPopular,
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: category,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/categories/:id
// @desc    Update an existing category by ID (Admin only)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID format.',
      });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const { name, slug, description, emoji, tintColor, accentColor, isPopular } = req.body;

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Category name must be a non-empty string.',
        });
      }
      category.name = name;
    }
    if (slug !== undefined) category.slug = slug;
    if (description !== undefined) category.description = description;
    if (emoji !== undefined) category.emoji = emoji;
    if (tintColor !== undefined) category.tintColor = tintColor;
    if (accentColor !== undefined) category.accentColor = accentColor;
    if (isPopular !== undefined) category.isPopular = isPopular;

    const updatedCategory = await category.save();

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      data: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category by ID (Admin only)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID format.',
      });
    }

    const deletedCategory = await Category.findByIdAndDelete(id);
    if (!deletedCategory) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
      data: deletedCategory,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
