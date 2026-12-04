"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const User_1 = require("../models/User");
const SellerProfile_1 = require("../models/SellerProfile");
const Product_1 = require("../models/Product");
const Order_1 = require("../models/Order");
const Category_1 = require("../models/Category");
const Festival_1 = require("../models/Festival");
const Complaint_1 = require("../models/Complaint");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.use(auth_1.authenticate, (0, auth_1.authorizeRoles)('admin'));
// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
    try {
        const [buyersCount, sellersCount, pendingSellersCount, productsCount, pendingProductsCount, orders, complaintsCount, sellers, products, users, complaints, categories, festivals,] = await Promise.all([
            User_1.User.countDocuments({ role: 'buyer' }),
            SellerProfile_1.SellerProfile.countDocuments(),
            SellerProfile_1.SellerProfile.countDocuments({ verificationStatus: 'pending' }),
            Product_1.Product.countDocuments(),
            Product_1.Product.countDocuments({ approvalStatus: 'pending' }),
            Order_1.Order.find().populate('buyer', 'name email').sort({ createdAt: -1 }),
            Complaint_1.Complaint.countDocuments({ status: { $in: ['open', 'investigating'] } }),
            SellerProfile_1.SellerProfile.find().populate('user', 'name email isActive').sort({ createdAt: -1 }),
            Product_1.Product.find().populate('seller', 'storeName').populate('category', 'name').sort({ createdAt: -1 }),
            User_1.User.find().select('-password').sort({ createdAt: -1 }),
            Complaint_1.Complaint.find().populate('user', 'name email').populate('order', 'orderNumber totalAmount').sort({ createdAt: -1 }),
            Category_1.Category.find().sort({ displayOrder: 1 }),
            Festival_1.Festival.find().sort({ displayOrder: 1 }),
        ]);
        const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
        const totalCommission = orders.reduce((acc, o) => acc + o.items.reduce((s, item) => s + (item.commissionAmount || 0), 0), 0);
        res.json({
            stats: {
                buyersCount,
                sellersCount,
                pendingSellersCount,
                productsCount,
                pendingProductsCount,
                ordersCount: orders.length,
                totalRevenue,
                totalCommission,
                openComplaintsCount: complaintsCount,
            },
            users,
            sellers,
            products,
            orders,
            complaints,
            categories,
            festivals,
        });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/admin/sellers/:id
router.put('/sellers/:id', async (req, res, next) => {
    try {
        const { verificationStatus, commissionRate, isFeatured } = req.body;
        const seller = await SellerProfile_1.SellerProfile.findByIdAndUpdate(req.params.id, {
            ...(verificationStatus && { verificationStatus }),
            ...(commissionRate !== undefined && { commissionRate: Number(commissionRate) }),
            ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
        }, { new: true });
        res.json({ seller });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/admin/products/:id/approval
router.put('/products/:id/approval', async (req, res, next) => {
    try {
        const { approvalStatus } = req.body;
        const product = await Product_1.Product.findByIdAndUpdate(req.params.id, { approvalStatus }, { new: true });
        res.json({ product });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/admin/products/:id/try-on-approval
router.put('/products/:id/try-on-approval', async (req, res, next) => {
    try {
        const approvalStatus = req.body.approvalStatus;
        if (!['pending', 'approved', 'rejected'].includes(approvalStatus)) {
            return res.status(400).json({ message: 'Valid try-on asset approval status is required' });
        }
        const product = await Product_1.Product.findById(req.params.id);
        if (!product)
            return res.status(404).json({ message: 'Product not found' });
        if (!product.tryOnAsset)
            return res.status(400).json({ message: 'Product has no try-on asset to review' });
        product.tryOnAsset.approvalStatus = approvalStatus;
        product.tryOnAsset.reviewedAt = approvalStatus === 'pending' ? undefined : new Date();
        await product.save();
        res.json({ product });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/admin/users/:id/status
router.put('/users/:id/status', async (req, res, next) => {
    try {
        const { isActive } = req.body;
        const user = await User_1.User.findByIdAndUpdate(req.params.id, { isActive: Boolean(isActive) }, { new: true });
        res.json({ user });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/admin/complaints/:id
router.put('/complaints/:id', async (req, res, next) => {
    try {
        const { status, adminNotes, refundAmount } = req.body;
        const complaint = await Complaint_1.Complaint.findByIdAndUpdate(req.params.id, { status, adminNotes, ...(refundAmount !== undefined && { refundAmount: Number(refundAmount) }) }, { new: true });
        if (status === 'refunded' && complaint?.order) {
            await Order_1.Order.findByIdAndUpdate(complaint.order, {
                paymentStatus: 'refunded',
                orderStatus: 'cancelled',
            });
        }
        res.json({ complaint });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
