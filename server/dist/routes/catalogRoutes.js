"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const Category_1 = require("../models/Category");
const Festival_1 = require("../models/Festival");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// GET /api/catalog/categories
router.get('/categories', async (_req, res, next) => {
    try {
        const categories = await Category_1.Category.find({ isActive: true }).sort({ displayOrder: 1 });
        res.json({ categories });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/catalog/categories (Admin)
router.post('/categories', auth_1.authenticate, (0, auth_1.authorizeRoles)('admin'), async (req, res, next) => {
    try {
        const category = await Category_1.Category.create(req.body);
        res.status(201).json({ category });
    }
    catch (err) {
        next(err);
    }
});
// DELETE /api/catalog/categories/:id (Admin)
router.delete('/categories/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)('admin'), async (req, res, next) => {
    try {
        await Category_1.Category.findByIdAndDelete(req.params.id);
        res.json({ message: 'Category removed' });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/catalog/festivals
router.get('/festivals', async (_req, res, next) => {
    try {
        const festivals = await Festival_1.Festival.find({ isActive: true }).sort({ displayOrder: 1 });
        res.json({ festivals });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/catalog/festivals (Admin)
router.post('/festivals', auth_1.authenticate, (0, auth_1.authorizeRoles)('admin'), async (req, res, next) => {
    try {
        const festival = await Festival_1.Festival.create(req.body);
        res.status(201).json({ festival });
    }
    catch (err) {
        next(err);
    }
});
// DELETE /api/catalog/festivals/:id (Admin)
router.delete('/festivals/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)('admin'), async (req, res, next) => {
    try {
        await Festival_1.Festival.findByIdAndDelete(req.params.id);
        res.json({ message: 'Festival removed' });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
