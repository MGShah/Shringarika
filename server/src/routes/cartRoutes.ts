import express from 'express';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { CustomDesign } from '../models/CustomDesign';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// GET /api/cart
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user!._id, items: [] });
    }
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

// POST /api/cart/items
router.post('/items', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { itemType = 'product', productId, customDesignId, sizeLabel = 'Size 4', quantity = 1 } = req.body;
    let cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) cart = await Cart.create({ user: req.user!._id, items: [] });

    if (itemType === 'custom_design') {
      const design = await CustomDesign.findById(customDesignId).populate('seller', 'storeName');
      if (!design) return res.status(404).json({ message: 'Custom design not found' });

      const sellerDoc: any = design.seller;
      cart.items.push({
        itemType: 'custom_design',
        customDesign: design._id as any,
        seller: sellerDoc?._id,
        sellerName: sellerDoc?.storeName || 'Vrindavan Royal Atelier',
        title: `Custom: ${design.title}`,
        image: design.referenceImages[0] || '/images/poshak-royal-maroon.jpg',
        sizeLabel: design.idolSize,
        quantity: Number(quantity) || 1,
        unitPrice: design.estimatedPrice,
      });
    } else {
      const product = await Product.findById(productId).populate('seller', 'storeName');
      if (!product) return res.status(404).json({ message: 'Product not found' });

      const variant = product.sizeVariants.find((v) => v.sizeLabel === sizeLabel) || product.sizeVariants[0];
      if (variant && variant.stock < Number(quantity)) {
        return res.status(400).json({ message: `Only ${variant.stock} left in stock for ${sizeLabel}` });
      }

      const unitPrice = product.discountPrice + (variant?.priceAdjustment || 0);
      const sellerDoc: any = product.seller;

      const existingIdx = cart.items.findIndex(
        (item) => item.itemType === 'product' && String(item.product) === String(product._id) && item.sizeLabel === sizeLabel
      );

      if (existingIdx > -1) {
        cart.items[existingIdx].quantity += Number(quantity) || 1;
      } else {
        cart.items.push({
          itemType: 'product',
          product: product._id as any,
          seller: sellerDoc?._id,
          sellerName: sellerDoc?.storeName || 'Shringarika Seller',
          title: product.title,
          image: product.images[0] || '/images/poshak-royal-maroon.jpg',
          sizeLabel: variant?.sizeLabel || sizeLabel,
          quantity: Number(quantity) || 1,
          unitPrice,
        });
      }
    }

    await cart.save();
    res.status(201).json({ cart });
  } catch (err) {
    next(err);
  }
});

// PUT /api/cart/items/:itemId
router.put('/items/:itemId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.find((i) => String(i._id) === req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found in cart' });

    if (Number(quantity) <= 0) {
      cart.items = cart.items.filter((i) => String(i._id) !== req.params.itemId);
    } else {
      item.quantity = Number(quantity);
    }
    await cart.save();
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/cart/items/:itemId
router.delete('/items/:itemId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    cart.items = cart.items.filter((i) => String(i._id) !== req.params.itemId);
    await cart.save();
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/cart
router.delete('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user!._id },
      { items: [] },
      { new: true }
    );
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

export default router;

