import express from 'express';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import GreetingCard from '../models/GreetingCard.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/cards
// @desc    Get all greeting cards (supports optional ?featured=true, ?trending=true, ?search=text)
router.get('/', async (req, res, next) => {
  try {
    const { featured, trending, search } = req.query;
    const filter = {};

    if (featured === 'true') filter.isFeatured = true;
    if (trending === 'true') filter.isTrending = true;
    if (search && typeof search === 'string' && search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      const matchingCategories = await Category.find({ name: regex }).select('_id');
      const categoryIds = matchingCategories.map((cat) => cat._id);

      filter.$or = [
        { title: regex },
        { subtitle: regex },
        { description: regex },
        { defaultMessage: regex },
        ...(categoryIds.length > 0 ? [{ category: { $in: categoryIds } }] : []),
      ];
    }

    const cards = await GreetingCard.find(filter)
      .populate('category', 'name slug emoji tintColor accentColor')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cards.length,
      data: cards,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/cards/category/:categoryId
// @desc    Get all greeting cards belonging to a category (by category ObjectId or slug)
router.get('/category/:categoryId', async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    let categoryDoc = null;

    if (mongoose.Types.ObjectId.isValid(categoryId)) {
      categoryDoc = await Category.findById(categoryId);
    } else {
      categoryDoc = await Category.findOne({ slug: categoryId.toLowerCase() });
    }

    if (!categoryDoc) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const cards = await GreetingCard.find({ category: categoryDoc._id })
      .populate('category', 'name slug emoji tintColor accentColor')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      category: categoryDoc,
      count: cards.length,
      data: cards,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/cards/:id
// @desc    Get a single greeting card by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid greeting card ID format.',
      });
    }

    const card = await GreetingCard.findById(id).populate(
      'category',
      'name slug emoji tintColor accentColor'
    );

    if (!card) {
      return res.status(404).json({
        success: false,
        message: 'Greeting card not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: card,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/cards
// @desc    Create a new greeting card (Admin only)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const {
      title,
      category,
      subtitle,
      description,
      defaultMessage,
      quickMessages,
      imageUrl,
      theme,
      isFeatured,
      isTrending,
    } = req.body;

    const resolvedDefaultMessage = (defaultMessage || description || '').trim();
    const resolvedSubtitle = (subtitle || description || '').trim();

    if (!title || !title.trim() || !resolvedDefaultMessage || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, and description or default message are required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID format.',
      });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: 'Selected category does not exist.',
      });
    }

    const card = await GreetingCard.create({
      title,
      category,
      subtitle: resolvedSubtitle,
      description: (description || resolvedSubtitle || '').trim(),
      defaultMessage: resolvedDefaultMessage,
      quickMessages,
      imageUrl,
      theme,
      isFeatured,
      isTrending,
    });

    const populatedCard = await card.populate(
      'category',
      'name slug emoji tintColor accentColor'
    );

    res.status(201).json({
      success: true,
      message: 'Greeting card created successfully.',
      data: populatedCard,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/cards/:id
// @desc    Update an existing greeting card by ID (Admin only)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid greeting card ID format.',
      });
    }

    const card = await GreetingCard.findById(id);
    if (!card) {
      return res.status(404).json({
        success: false,
        message: 'Greeting card not found.',
      });
    }

    const {
      title,
      category,
      subtitle,
      description,
      defaultMessage,
      quickMessages,
      imageUrl,
      theme,
      isFeatured,
      isTrending,
      likes,
      sharesCount,
    } = req.body;

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category ID format.',
        });
      }

      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: 'Selected category does not exist.',
        });
      }
      card.category = category;
    }

    if (title !== undefined) card.title = title;
    if (subtitle !== undefined) card.subtitle = subtitle;
    if (description !== undefined) {
      card.description = description;
      if (subtitle === undefined) card.subtitle = description;
    }
    if (defaultMessage !== undefined) card.defaultMessage = defaultMessage;
    if (quickMessages !== undefined) card.quickMessages = quickMessages;
    if (imageUrl !== undefined) card.imageUrl = imageUrl;
    if (theme !== undefined) card.theme = { ...card.theme.toObject(), ...theme };
    if (isFeatured !== undefined) card.isFeatured = isFeatured;
    if (isTrending !== undefined) card.isTrending = isTrending;
    if (likes !== undefined) card.likes = likes;
    if (sharesCount !== undefined) card.sharesCount = sharesCount;

    const updatedCard = await card.save();
    await updatedCard.populate('category', 'name slug emoji tintColor accentColor');

    res.status(200).json({
      success: true,
      message: 'Greeting card updated successfully.',
      data: updatedCard,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/cards/:id
// @desc    Delete a greeting card by ID (Admin only)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid greeting card ID format.',
      });
    }

    const deletedCard = await GreetingCard.findByIdAndDelete(id);
    if (!deletedCard) {
      return res.status(404).json({
        success: false,
        message: 'Greeting card not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Greeting card deleted successfully.',
      data: deletedCard,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
