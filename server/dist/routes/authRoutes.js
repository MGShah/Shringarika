"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const SellerProfile_1 = require("../models/SellerProfile");
const env_1 = require("../config/env");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
function signToken(userId, role) {
    return jsonwebtoken_1.default.sign({ userId, role }, env_1.env.jwtSecret, {
        expiresIn: env_1.env.jwtExpiresIn,
    });
}
// POST /api/auth/register
router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password, role, phone, storeName, city, tagline, description, specialties } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email and password are required' });
        }
        const allowedRole = role === 'seller' ? 'seller' : 'buyer';
        const existing = await User_1.User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }
        const user = await User_1.User.create({
            name,
            email,
            password,
            role: allowedRole,
            phone,
        });
        let sellerProfile = null;
        if (allowedRole === 'seller') {
            const baseSlug = (storeName || `${name}-atelier`)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
            sellerProfile = await SellerProfile_1.SellerProfile.create({
                user: user._id,
                storeName: storeName || `${name} Shringar Kendra`,
                slug,
                city: city || 'Vrindavan',
                tagline: tagline || 'Handcrafted with Vrindavan Bhakti',
                description: description || 'Authentic Laddu Gopal vastra and shringar crafted with devotion.',
                specialties: Array.isArray(specialties) ? specialties : ['Poshak', 'Shringar'],
                verificationStatus: 'pending',
            });
        }
        const token = signToken(String(user._id), user.role);
        res.status(201).json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                language: user.language,
                wishlist: user.wishlist,
                savedMeasurements: user.savedMeasurements,
                addresses: user.addresses,
            },
            sellerProfile,
        });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const user = await User_1.User.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        if (!user.isActive) {
            return res.status(403).json({ message: 'This account has been suspended' });
        }
        const sellerProfile = user.role === 'seller' ? await SellerProfile_1.SellerProfile.findOne({ user: user._id }) : null;
        const token = signToken(String(user._id), user.role);
        res.json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                language: user.language,
                wishlist: user.wishlist,
                savedMeasurements: user.savedMeasurements,
                addresses: user.addresses,
            },
            sellerProfile,
        });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/auth/me
router.get('/me', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = await User_1.User.findById(req.user._id).populate('wishlist');
        const sellerProfile = user?.role === 'seller' ? await SellerProfile_1.SellerProfile.findOne({ user: user._id }) : null;
        res.json({ user, sellerProfile });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/auth/profile
router.put('/profile', auth_1.authenticate, async (req, res, next) => {
    try {
        const { name, phone, language } = req.body;
        const user = await User_1.User.findByIdAndUpdate(req.user._id, { ...(name && { name }), ...(phone !== undefined && { phone }), ...(language && { language }) }, { new: true });
        res.json({ user });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/auth/measurements
router.post('/measurements', auth_1.authenticate, async (req, res, next) => {
    try {
        const { label, idolSize, heightInches, chestInches, waistInches, shoulderInches, notes } = req.body;
        const user = await User_1.User.findById(req.user._id);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        user.savedMeasurements.push({ label, idolSize, heightInches, chestInches, waistInches, shoulderInches, notes });
        await user.save();
        res.status(201).json({ savedMeasurements: user.savedMeasurements });
    }
    catch (err) {
        next(err);
    }
});
// DELETE /api/auth/measurements/:id
router.delete('/measurements/:id', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = await User_1.User.findById(req.user._id);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        user.savedMeasurements = user.savedMeasurements.filter((m) => String(m._id) !== req.params.id);
        await user.save();
        res.json({ savedMeasurements: user.savedMeasurements });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/auth/addresses
router.post('/addresses', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = await User_1.User.findById(req.user._id);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        if (req.body.isDefault) {
            user.addresses.forEach((a) => { a.isDefault = false; });
        }
        user.addresses.push(req.body);
        await user.save();
        res.status(201).json({ addresses: user.addresses });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/auth/wishlist/:productId
router.post('/wishlist/:productId', auth_1.authenticate, async (req, res, next) => {
    try {
        const user = await User_1.User.findById(req.user._id);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        const pid = req.params.productId;
        const exists = user.wishlist.some((id) => String(id) === pid);
        if (exists) {
            user.wishlist = user.wishlist.filter((id) => String(id) !== pid);
        }
        else {
            user.wishlist.push(pid);
        }
        await user.save();
        await user.populate('wishlist');
        res.json({ wishlist: user.wishlist, added: !exists });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
