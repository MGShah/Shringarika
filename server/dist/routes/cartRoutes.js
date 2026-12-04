"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const Cart_1 = require("../models/Cart");
const Product_1 = require("../models/Product");
const CustomDesign_1 = require("../models/CustomDesign");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// POST /api/cart/design - add a saved design's selected products as one cart operation
router.post('/design', auth_1.authenticate, async (req, res, next) => {
    try {
        const design = await CustomDesign_1.CustomDesign.findById(req.body.customDesignId);
        if (!design)
            return res.status(404).json({ message: 'Custom design not found' });
        if (String(design.user) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized to add this design to your cart' });
        }
        if (design.selectedProducts.length === 0) {
            return res.status(400).json({ message: 'Select at least one product for your complete look' });
        }
        const selected = new Map();
        for (const item of design.selectedProducts) {
            const productId = String(item.product);
            const key = `${productId}:${item.sizeLabel}`;
            const previous = selected.get(key);
            selected.set(key, {
                productId,
                sizeLabel: item.sizeLabel,
                quantity: (previous?.quantity || 0) + item.quantity,
                color: item.color || previous?.color,
            });
        }
        const productIds = Array.from(new Set(Array.from(selected.values()).map((item) => item.productId)));
        const products = await Product_1.Product.find({
            _id: { $in: productIds },
            approvalStatus: 'approved',
        }).populate('seller', 'storeName');
        const productById = new Map(products.map((product) => [String(product._id), product]));
        if (products.length !== productIds.length) {
            return res.status(400).json({ message: 'One or more selected products are no longer available' });
        }
        const cart = (await Cart_1.Cart.findOne({ user: req.user._id })) ||
            (await Cart_1.Cart.create({ user: req.user._id, items: [] }));
        for (const item of selected.values()) {
            const product = productById.get(item.productId);
            const variant = product.sizeVariants.find((size) => size.sizeLabel === item.sizeLabel);
            if (!variant) {
                return res.status(400).json({ message: `${product.title} is not available in ${item.sizeLabel}` });
            }
            if (item.color && (product.availableColors || []).length > 0 && !product.availableColors.includes(item.color)) {
                return res.status(400).json({ message: `${item.color} is not available for ${product.title}` });
            }
            const quantityAlreadyInCart = cart.items
                .filter((cartItem) => String(cartItem.product) === item.productId &&
                cartItem.sizeLabel === item.sizeLabel &&
                String(cartItem.customDesign || '') !== String(design._id))
                .reduce((total, cartItem) => total + cartItem.quantity, 0);
            if (variant.stock < item.quantity + quantityAlreadyInCart) {
                return res.status(409).json({
                    message: `Only ${Math.max(0, variant.stock - quantityAlreadyInCart)} left for ${product.title} (${item.sizeLabel})`,
                });
            }
        }
        cart.items = cart.items.filter((item) => String(item.customDesign || '') !== String(design._id));
        for (const item of selected.values()) {
            const product = productById.get(item.productId);
            const variant = product.sizeVariants.find((size) => size.sizeLabel === item.sizeLabel);
            const seller = product.seller;
            cart.items.push({
                itemType: 'product',
                product: product._id,
                customDesign: design._id,
                customDesignTitle: design.title,
                seller: seller?._id,
                sellerName: seller?.storeName || 'Shringarika Seller',
                title: product.title,
                image: product.images[0] || '/images/poshak-royal-maroon.jpg',
                sizeLabel: variant.sizeLabel,
                color: item.color,
                quantity: item.quantity,
                unitPrice: product.discountPrice + variant.priceAdjustment,
            });
        }
        await cart.save();
        res.status(201).json({ cart });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/cart
router.get('/', auth_1.authenticate, async (req, res, next) => {
    try {
        let cart = await Cart_1.Cart.findOne({ user: req.user._id });
        if (!cart) {
            cart = await Cart_1.Cart.create({ user: req.user._id, items: [] });
        }
        res.json({ cart });
    }
    catch (err) {
        next(err);
    }
});
// POST /api/cart/items
router.post('/items', auth_1.authenticate, async (req, res, next) => {
    try {
        const { itemType = 'product', productId, customDesignId, sizeLabel = 'Size 4', color, quantity = 1 } = req.body;
        let cart = await Cart_1.Cart.findOne({ user: req.user._id });
        if (!cart)
            cart = await Cart_1.Cart.create({ user: req.user._id, items: [] });
        if (itemType === 'custom_design') {
            const design = await CustomDesign_1.CustomDesign.findById(customDesignId).populate('seller', 'storeName');
            if (!design)
                return res.status(404).json({ message: 'Custom design not found' });
            const sellerDoc = design.seller;
            cart.items.push({
                itemType: 'custom_design',
                customDesign: design._id,
                seller: sellerDoc?._id,
                sellerName: sellerDoc?.storeName || 'Vrindavan Royal Atelier',
                title: `Custom: ${design.title}`,
                image: design.referenceImages[0] || '/images/poshak-royal-maroon.jpg',
                sizeLabel: design.idolSize,
                quantity: Number(quantity) || 1,
                unitPrice: design.estimatedPrice,
            });
        }
        else {
            const product = await Product_1.Product.findById(productId).populate('seller', 'storeName');
            if (!product)
                return res.status(404).json({ message: 'Product not found' });
            const variant = product.sizeVariants.find((v) => v.sizeLabel === sizeLabel) || product.sizeVariants[0];
            if (color && (product.availableColors || []).length > 0 && !product.availableColors.includes(color)) {
                return res.status(400).json({ message: `${color} is not available for ${product.title}` });
            }
            if (variant && variant.stock < Number(quantity)) {
                return res.status(400).json({ message: `Only ${variant.stock} left in stock for ${sizeLabel}` });
            }
            const unitPrice = product.discountPrice + (variant?.priceAdjustment || 0);
            const sellerDoc = product.seller;
            const existingIdx = cart.items.findIndex((item) => item.itemType === 'product' &&
                String(item.product) === String(product._id) &&
                item.sizeLabel === sizeLabel &&
                item.color === (color || product.availableColors?.[0] || product.color));
            if (existingIdx > -1) {
                cart.items[existingIdx].quantity += Number(quantity) || 1;
            }
            else {
                cart.items.push({
                    itemType: 'product',
                    product: product._id,
                    seller: sellerDoc?._id,
                    sellerName: sellerDoc?.storeName || 'Shringarika Seller',
                    title: product.title,
                    image: product.images[0] || '/images/poshak-royal-maroon.jpg',
                    sizeLabel: variant?.sizeLabel || sizeLabel,
                    color: color || product.availableColors[0] || product.color,
                    quantity: Number(quantity) || 1,
                    unitPrice,
                });
            }
        }
        await cart.save();
        res.status(201).json({ cart });
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/cart/items/:itemId
router.put('/items/:itemId', auth_1.authenticate, async (req, res, next) => {
    try {
        const { quantity } = req.body;
        const cart = await Cart_1.Cart.findOne({ user: req.user._id });
        if (!cart)
            return res.status(404).json({ message: 'Cart not found' });
        const item = cart.items.find((i) => String(i._id) === req.params.itemId);
        if (!item)
            return res.status(404).json({ message: 'Item not found in cart' });
        if (Number(quantity) <= 0) {
            cart.items = cart.items.filter((i) => String(i._id) !== req.params.itemId);
        }
        else {
            item.quantity = Number(quantity);
        }
        await cart.save();
        res.json({ cart });
    }
    catch (err) {
        next(err);
    }
});
// DELETE /api/cart/items/:itemId
router.delete('/items/:itemId', auth_1.authenticate, async (req, res, next) => {
    try {
        const cart = await Cart_1.Cart.findOne({ user: req.user._id });
        if (!cart)
            return res.status(404).json({ message: 'Cart not found' });
        cart.items = cart.items.filter((i) => String(i._id) !== req.params.itemId);
        await cart.save();
        res.json({ cart });
    }
    catch (err) {
        next(err);
    }
});
// DELETE /api/cart
router.delete('/', auth_1.authenticate, async (req, res, next) => {
    try {
        const cart = await Cart_1.Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { new: true });
        res.json({ cart });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
