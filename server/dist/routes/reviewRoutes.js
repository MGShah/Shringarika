"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const Review_1 = require("../models/Review");
const Product_1 = require("../models/Product");
const SellerProfile_1 = require("../models/SellerProfile");
const Complaint_1 = require("../models/Complaint");
const Order_1 = require("../models/Order");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// GET /api/reviews/featured
router.get('/featured', async (_req, res, next) => {
    try {
        const reviews = await Review_1.Review.find()
            .populate('user', 'name')
            .populate('product', 'title slug images')
            .populate('seller', 'storeName city')
            .sort({ rating: -1, createdAt: -1 })
            .limit(6);
        res.json({ reviews });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/reviews
router.post('/', auth_1.authenticate, async (req, res, next) => {
    try {
        const { productId, sellerId, rating, title, comment } = req.body;
        if (!rating || !comment) {
            return res.status(400).json({ message: 'Rating and comment are required' });
        }
        let resolvedSeller = sellerId;
        if (productId && !resolvedSeller) {
            const prod = await Product_1.Product.findById(productId);
            if (prod)
                resolvedSeller = prod.seller;
        }
        const hasPurchased = productId
            ? Boolean(await Order_1.Order.findOne({ buyer: req.user._id, 'items.product': productId }))
            : false;
        const review = await Review_1.Review.create({
            user: req.user._id,
            product: productId || undefined,
            seller: resolvedSeller,
            rating: Number(rating),
            title: title || '',
            comment,
            verifiedPurchase: hasPurchased,
        });
        if (productId) {
            const stats = await Review_1.Review.aggregate([
                { $match: { product: review.product } },
                { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
            ]);
            if (stats[0]) {
                await Product_1.Product.findByIdAndUpdate(productId, {
                    ratingAverage: Number(stats[0].avg.toFixed(1)),
                    ratingCount: stats[0].count,
                });
            }
        }
        if (resolvedSeller) {
            const sStats = await Review_1.Review.aggregate([
                { $match: { seller: review.seller } },
                { $group: { _id: '$seller', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
            ]);
            if (sStats[0]) {
                await SellerProfile_1.SellerProfile.findByIdAndUpdate(resolvedSeller, {
                    ratingAverage: Number(sStats[0].avg.toFixed(1)),
                    ratingCount: sStats[0].count,
                });
            }
        }
        await review.populate('user', 'name');
        res.status(201).json({ review });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/reviews/complaints (Buyer raises complaint or refund request)
router.post('/complaints', auth_1.authenticate, async (req, res, next) => {
    try {
        const { orderId, type, subject, description } = req.body;
        const complaint = await Complaint_1.Complaint.create({
            user: req.user._id,
            order: orderId || undefined,
            type: type || 'complaint',
            subject,
            description,
        });
        res.status(201).json({ complaint });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/reviews/complaints/my
router.get('/complaints/my', auth_1.authenticate, async (req, res, next) => {
    try {
        const complaints = await Complaint_1.Complaint.find({ user: req.user._id })
            .populate('order', 'orderNumber totalAmount')
            .sort({ createdAt: -1 });
        res.json({ complaints });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
