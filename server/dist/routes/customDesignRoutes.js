"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateCustomDesignPrice = calculateCustomDesignPrice;
const express_1 = __importDefault(require("express"));
const CustomDesign_1 = require("../models/CustomDesign");
const SellerProfile_1 = require("../models/SellerProfile");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Server-side dynamic price calculator for custom designs
function calculateCustomDesignPrice(payload) {
    const sizeMatch = payload.idolSize?.match(/\d+/);
    const sizeNum = sizeMatch ? parseInt(sizeMatch[0], 10) : 5;
    let base = 450 + sizeNum * 95;
    if (payload.krishnaType?.includes('Radha Krishna')) {
        base += 650; // Dual Yugal Jodi vastra
    }
    else if (payload.krishnaType?.includes('Shrinathji') || payload.krishnaType?.includes('Standing')) {
        base += 250;
    }
    const fabricPrices = {
        'Pure Vrindavan Cotton': 150,
        'Banarasi Silk Brocade': 650,
        'Royal Velvet': 550,
        'Chanderi Organza': 420,
        'Georgette Net': 320,
        'Quilted Winter Pashmina': 600,
    };
    base += fabricPrices[payload.fabric] ?? 300;
    const embroideryPrices = {
        'Gota Patti Border': 250,
        'Royal Zardozi & Dabka': 950,
        'Kundan & Pearl Handwork': 850,
        'Resham Floral Threadwork': 450,
        'Mirror & Sequins Festive': 400,
    };
    base += embroideryPrices[payload.embroidery] ?? 350;
    const stylePrices = {
        'Classic Circular Ghera': 0,
        'Layered Peacock Trail': 450,
        'Royal Lehenga & Patka': 380,
        'Angarkha & Dhoti Set': 320,
        'Maharaja Darbar Set': 650,
    };
    base += stylePrices[payload.poshakStyle] ?? 200;
    const jewelleryCount = Array.isArray(payload.jewelleryOptions) ? payload.jewelleryOptions.length : 0;
    base += jewelleryCount * 240;
    if (payload.bansuriStyle && payload.bansuriStyle !== 'None')
        base += 280;
    if (payload.pichwaiBackground && payload.pichwaiBackground !== 'None')
        base += 790;
    return Math.round(base);
}
// POST /api/custom-designs/estimate
router.post('/estimate', (req, res) => {
    const estimatedPrice = calculateCustomDesignPrice(req.body);
    res.json({ estimatedPrice });
});
// GET /api/custom-designs/my
router.get('/my', auth_1.authenticate, async (req, res, next) => {
    try {
        const designs = await CustomDesign_1.CustomDesign.find({ user: req.user._id })
            .populate('seller', 'storeName slug city')
            .sort({ createdAt: -1 });
        res.json({ designs });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/custom-designs/:id
router.get('/:id', auth_1.authenticate, async (req, res, next) => {
    try {
        const design = await CustomDesign_1.CustomDesign.findById(req.params.id).populate('seller', 'storeName slug city');
        if (!design)
            return res.status(404).json({ message: 'Custom design not found' });
        if (String(design.user) !== String(req.user._id) && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        res.json({ design });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/custom-designs
router.post('/', auth_1.authenticate, async (req, res, next) => {
    try {
        const estimatedPrice = calculateCustomDesignPrice(req.body);
        let sellerId = req.body.seller;
        if (!sellerId && req.body.status === 'submitted_to_seller') {
            const featured = await SellerProfile_1.SellerProfile.findOne({ verificationStatus: 'approved' }).sort({ isFeatured: -1 });
            sellerId = featured?._id;
        }
        const design = await CustomDesign_1.CustomDesign.create({
            ...req.body,
            user: req.user._id,
            seller: sellerId,
            estimatedPrice,
        });
        await design.populate('seller', 'storeName slug city');
        res.status(201).json({ design });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/custom-designs/:id
router.put('/:id', auth_1.authenticate, async (req, res, next) => {
    try {
        const design = await CustomDesign_1.CustomDesign.findById(req.params.id);
        if (!design)
            return res.status(404).json({ message: 'Custom design not found' });
        const isBuyer = String(design.user) === String(req.user._id);
        if (!isBuyer && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        const updatedData = { ...req.body };
        if (updatedData.idolSize ||
            updatedData.fabric ||
            updatedData.embroidery ||
            updatedData.krishnaType ||
            updatedData.poshakStyle ||
            updatedData.jewelleryOptions ||
            updatedData.bansuriStyle ||
            updatedData.pichwaiBackground) {
            updatedData.estimatedPrice = calculateCustomDesignPrice({
                krishnaType: updatedData.krishnaType || design.krishnaType,
                idolSize: updatedData.idolSize || design.idolSize,
                fabric: updatedData.fabric || design.fabric,
                embroidery: updatedData.embroidery || design.embroidery,
                poshakStyle: updatedData.poshakStyle || design.poshakStyle,
                jewelleryOptions: updatedData.jewelleryOptions || design.jewelleryOptions,
                bansuriStyle: updatedData.bansuriStyle || design.bansuriStyle,
                pichwaiBackground: updatedData.pichwaiBackground || design.pichwaiBackground,
            });
        }
        const updated = await CustomDesign_1.CustomDesign.findByIdAndUpdate(req.params.id, updatedData, { new: true }).populate('seller', 'storeName slug city');
        res.json({ design: updated });
    }
    catch (err) {
        next(err);
    }
});
// DELETE /api/custom-designs/:id
router.delete('/:id', auth_1.authenticate, async (req, res, next) => {
    try {
        const design = await CustomDesign_1.CustomDesign.findById(req.params.id);
        if (!design)
            return res.status(404).json({ message: 'Custom design not found' });
        if (String(design.user) !== String(req.user._id) && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        await design.deleteOne();
        res.json({ message: 'Custom design deleted' });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
