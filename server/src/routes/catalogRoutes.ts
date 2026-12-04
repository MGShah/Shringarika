import express from 'express';
import { Category } from '../models/Category';
import { Festival } from '../models/Festival';
import { authenticate, authorizeRoles } from '../middleware/auth';

const router = express.Router();

// GET /api/catalog/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// POST /api/catalog/categories (Admin)
router.post('/categories', authenticate, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/catalog/categories/:id (Admin)
router.delete('/categories/:id', authenticate, authorizeRoles('admin'), async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category removed' });
  } catch (err) {
    next(err);
  }
});

// GET /api/catalog/festivals
router.get('/festivals', async (_req, res, next) => {
  try {
    const festivals = await Festival.find({ isActive: true }).sort({ displayOrder: 1 });
    res.json({ festivals });
  } catch (err) {
    next(err);
  }
});

// POST /api/catalog/festivals (Admin)
router.post('/festivals', authenticate, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const festival = await Festival.create(req.body);
    res.status(201).json({ festival });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/catalog/festivals/:id (Admin)
router.delete('/festivals/:id', authenticate, authorizeRoles('admin'), async (req, res, next) => {
  try {
    await Festival.findByIdAndDelete(req.params.id);
    res.json({ message: 'Festival removed' });
  } catch (err) {
    next(err);
  }
});

export default router;

