"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const SellerProfile_1 = require("../models/SellerProfile");
const Product_1 = require("../models/Product");
const Order_1 = require("../models/Order");
const CustomDesign_1 = require("../models/CustomDesign");
const Review_1 = require("../models/Review");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// GET /api/sellers/public - List featured & approved sellers
router.get('/public', async (_req, res, next) => {
    try {
        const sellers = await SellerProfile_1.SellerProfile.find({ verificationStatus: 'approved' })
            .populate('user', 'name')
            .sort({ isFeatured: -1, ratingAverage: -1 });
        res.json({ sellers });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/sellers/public/:slug
router.get('/public/:slug', async (req, res, next) => {
    try {
        const seller = await SellerProfile_1.SellerProfile.findOne({ slug: req.params.slug, verificationStatus: 'approved' }).populate('user', 'name');
        if (!seller)
            return res.status(404).json({ message: 'Seller not found' });
        const [products, reviews] = await Promise.all([
            Product_1.Product.find({ seller: seller._id, approvalStatus: 'approved' }).sort({ soldCount: -1 }),
            Review_1.Review.find({ seller: seller._id }).populate('user', 'name').sort({ createdAt: -1 }).limit(10),
        ]);
        res.json({ seller, products, reviews });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/sellers/me/dashboard - Seller dashboard data
router.get('/me/dashboard', auth_1.authenticate, (0, auth_1.authorizeRoles)('seller', 'admin'), async (req, res, next) => {
    try {
        const profile = await SellerProfile_1.SellerProfile.findOne({ user: req.user._id });
        if (!profile)
            return res.status(404).json({ message: 'Seller profile not found' });
        const [products, orders, customRequests, reviews] = await Promise.all([
            Product_1.Product.find({ seller: profile._id }).populate('category', 'name slug').sort({ createdAt: -1 }),
            Order_1.Order.find({ 'items.seller': profile._id })
                .populate('buyer', 'name email phone')
                .sort({ createdAt: -1 }),
            CustomDesign_1.CustomDesign.find({
                $or: [{ seller: profile._id }, { status: 'submitted_to_seller' }],
            })
                .populate('user', 'name email phone')
                .sort({ createdAt: -1 }),
            Review_1.Review.find({ seller: profile._id }).populate('user', 'name').populate('product', 'title').sort({ createdAt: -1 }),
        ]);
        // Filter each order's items to only this seller's items for clear view
        const sellerOrders = orders.map((order) => {
            const sellerItems = order.items.filter((i) => String(i.seller) === String(profile._id));
            const sellerTotal = sellerItems.reduce((acc, i) => acc + i.sellerEarning, 0);
            return {
                _id: order._id,
                orderNumber: order.orderNumber,
                buyer: order.buyer,
                shippingAddress: order.shippingAddress,
                paymentStatus: order.paymentStatus,
                orderStatus: order.orderStatus,
                createdAt: order.createdAt,
                items: sellerItems,
                sellerTotal,
            };
        });
        // Monthly analytics aggregation from real orders
        const monthlyMap = new Map();
        for (const o of sellerOrders) {
            const d = new Date(o.createdAt);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
            const prev = monthlyMap.get(key) || { month: label, revenue: 0, orders: 0 };
            prev.revenue += o.sellerTotal;
            prev.orders += 1;
            monthlyMap.set(key, prev);
        }
        res.json({
            profile,
            products,
            orders: sellerOrders,
            customRequests,
            reviews,
            analytics: {
                totalProducts: products.length,
                totalOrders: sellerOrders.length,
                totalEarnings: profile.totalEarnings,
                payoutBalance: profile.payoutBalance,
                monthlyRevenue: Array.from(monthlyMap.values()),
            },
        });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/sellers/me/profile
router.put('/me/profile', auth_1.authenticate, (0, auth_1.authorizeRoles)('seller'), async (req, res, next) => {
    try {
        const allowed = ['storeName', 'tagline', 'description', 'city', 'address', 'logo', 'bannerImage', 'gstNumber', 'panNumber', 'bankDetails', 'specialties'];
        const updates = {};
        for (const key of allowed) {
            if (req.body[key] !== undefined)
                updates[key] = req.body[key];
        }
        const profile = await SellerProfile_1.SellerProfile.findOneAndUpdate({ user: req.user._id }, updates, { new: true });
        res.json({ profile });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/sellers/me/orders/:orderId/status
router.put('/me/orders/:orderId/status', auth_1.authenticate, (0, auth_1.authorizeRoles)('seller', 'admin'), async (req, res, next) => {
    try {
        const { itemStatus } = req.body;
        const profile = await SellerProfile_1.SellerProfile.findOne({ user: req.user._id });
        const order = await Order_1.Order.findById(req.params.orderId);
        if (!order)
            return res.status(404).json({ message: 'Order not found' });
        order.items.forEach((item) => {
            if (!profile || String(item.seller) === String(profile._id) || req.user.role === 'admin') {
                item.itemStatus = itemStatus;
            }
        });
        if (itemStatus === 'shipped')
            order.orderStatus = 'shipped';
        else if (itemStatus === 'delivered')
            order.orderStatus = 'delivered';
        else if (itemStatus === 'crafting')
            order.orderStatus = 'processing';
        order.trackingHistory.push({
            status: itemStatus,
            message: `Artisan studio updated item status to ${itemStatus}`,
            timestamp: new Date(),
        });
        await order.save();
        res.json({ order });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/sellers/me/custom-requests/:designId
router.put('/me/custom-requests/:designId', auth_1.authenticate, (0, auth_1.authorizeRoles)('seller', 'admin'), async (req, res, next) => {
    try {
        const { status, sellerQuoteNote } = req.body;
        const profile = await SellerProfile_1.SellerProfile.findOne({ user: req.user._id });
        const design = await CustomDesign_1.CustomDesign.findByIdAndUpdate(req.params.designId, {
            ...(status && { status }),
            ...(sellerQuoteNote !== undefined && { sellerQuoteNote }),
            ...(profile && { seller: profile._id }),
        }, { new: true }).populate('user', 'name email phone');
        res.json({ design });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/sellers/me/payout-request
router.post('/me/payout-request', auth_1.authenticate, (0, auth_1.authorizeRoles)('seller'), async (req, res, next) => {
    try {
        const profile = await SellerProfile_1.SellerProfile.findOne({ user: req.user._id });
        if (!profile)
            return res.status(404).json({ message: 'Seller profile not found' });
        const amount = Number(req.body.amount) || profile.payoutBalance;
        if (amount <= 0 || amount > profile.payoutBalance) {
            return res.status(400).json({ message: 'Invalid payout amount' });
        }
        profile.payoutBalance -= amount;
        profile.payoutHistory.push({
            amount,
            status: 'requested',
            reference: `PAY-${Date.now().toString().slice(-6)}`,
            paidAt: new Date(),
        });
        await profile.save();
        res.json({ profile });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
