import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Order } from '../models/Order';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { CustomDesign } from '../models/CustomDesign';
import { SellerProfile } from '../models/SellerProfile';
import { authenticate, AuthRequest } from '../middleware/auth';
import { env, isRazorpayConfigured } from '../config/env';

const router = express.Router();

const razorpayClient = isRazorpayConfigured
  ? new Razorpay({ key_id: env.razorpayKeyId, key_secret: env.razorpayKeySecret })
  : null;

const DEMO_RAZORPAY_SECRET = 'shringarika_demo_razorpay_hmac_secret';

// POST /api/orders/payment/create-order
router.post('/payment/create-order', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { amount } = req.body;
    const amountInPaise = Math.round(Number(amount) * 100);
    if (!amountInPaise || amountInPaise <= 0) {
      return res.status(400).json({ message: 'Valid order amount is required' });
    }

    if (razorpayClient) {
      const rpOrder = await razorpayClient.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `shr_${Date.now()}`,
      });
      return res.json({
        mode: 'live',
        keyId: env.razorpayKeyId,
        razorpayOrderId: rpOrder.id,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
      });
    }

    // Verified Sandbox Payment Order
    const razorpayOrderId = `order_shr_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`;
    const demoPaymentId = `pay_shr_${Date.now()}`;
    const expectedSignature = crypto
      .createHmac('sha256', DEMO_RAZORPAY_SECRET)
      .update(`${razorpayOrderId}|${demoPaymentId}`)
      .digest('hex');

    res.json({
      mode: 'test',
      keyId: 'rzp_test_shringarika',
      razorpayOrderId,
      amount: amountInPaise,
      currency: 'INR',
      testPaymentSimulation: {
        razorpayPaymentId: demoPaymentId,
        razorpaySignature: expectedSignature,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const {
      shippingAddress,
      paymentMethod = 'razorpay',
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      directItems,
    } = req.body;

    if (!shippingAddress?.fullName || !shippingAddress?.line1 || !shippingAddress?.city || !shippingAddress?.pincode) {
      return res.status(400).json({ message: 'Complete shipping address is required' });
    }

    if (paymentMethod === 'razorpay') {
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({ message: 'Payment verification details missing' });
      }
      const secret = isRazorpayConfigured ? env.razorpayKeySecret : DEMO_RAZORPAY_SECRET;
      const generatedSig = crypto
        .createHmac('sha256', secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generatedSig !== razorpaySignature) {
        return res.status(400).json({ message: 'Invalid Razorpay payment signature' });
      }
    }

    const cart = await Cart.findOne({ user: req.user!._id });
    const sourceItems = Array.isArray(directItems) && directItems.length > 0 ? directItems : cart?.items || [];

    if (sourceItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const stockRequirements = new Map<string, { productId: string; sizeLabel: string; quantity: number }>();
    const designIds = new Set<string>();
    for (const item of sourceItems) {
      if (item.customDesign) designIds.add(String(item.customDesign));
      if (item.itemType === 'custom_design' || !item.product) continue;
      const key = `${String(item.product)}:${item.sizeLabel}`;
      const current = stockRequirements.get(key);
      stockRequirements.set(key, {
        productId: String(item.product),
        sizeLabel: item.sizeLabel,
        quantity: (current?.quantity || 0) + (Number(item.quantity) || 1),
      });
    }

    const [designs, products] = await Promise.all([
      CustomDesign.find({ _id: { $in: Array.from(designIds) } }).lean(),
      Product.find({ _id: { $in: Array.from(stockRequirements.values()).map((item) => item.productId) } }),
    ]);
    const designById = new Map(designs.map((design) => [String(design._id), design]));
    const productById = new Map(products.map((product) => [String(product._id), product]));

    for (const requirement of stockRequirements.values()) {
      const product = productById.get(requirement.productId);
      if (!product || product.approvalStatus !== 'approved') {
        return res.status(409).json({ message: 'A product in your cart is no longer available' });
      }
      const variant = product.sizeVariants.find((size) => size.sizeLabel === requirement.sizeLabel);
      if (!variant || variant.stock < requirement.quantity) {
        return res.status(409).json({
          message: `${product.title} no longer has enough stock for ${requirement.sizeLabel}`,
        });
      }
    }

    const fallbackSeller = await SellerProfile.findOne({ verificationStatus: 'approved' });
    const orderItems = [];
    let subtotal = 0;

    for (const item of sourceItems) {
      let sellerDoc = item.seller ? await SellerProfile.findById(item.seller) : null;
      if (!sellerDoc) sellerDoc = fallbackSeller;

      const unitPrice = Number(item.unitPrice);
      const qty = Number(item.quantity) || 1;
      const itemSubtotal = unitPrice * qty;
      const commissionRate = sellerDoc?.commissionRate ?? 10;
      const commissionAmount = Math.round((itemSubtotal * commissionRate) / 100);
      const sellerEarning = itemSubtotal - commissionAmount;

      subtotal += itemSubtotal;

      orderItems.push({
        itemType: item.itemType || 'product',
        product: item.product,
        customDesign: item.customDesign,
        customDesignSnapshot: item.customDesign
          ? designById.get(String(item.customDesign))
            ? {
                title: designById.get(String(item.customDesign))!.title,
                krishnaType: designById.get(String(item.customDesign))!.krishnaType,
                idolMaterial: designById.get(String(item.customDesign))!.idolMaterial,
                idolSize: designById.get(String(item.customDesign))!.idolSize,
                customMeasurements: designById.get(String(item.customDesign))!.customMeasurements,
                fabric: designById.get(String(item.customDesign))!.fabric,
                primaryColor: designById.get(String(item.customDesign))!.primaryColor,
                secondaryColor: designById.get(String(item.customDesign))!.secondaryColor,
                pattern: designById.get(String(item.customDesign))!.pattern,
                embroidery: designById.get(String(item.customDesign))!.embroidery,
                poshakStyle: designById.get(String(item.customDesign))!.poshakStyle,
                festivalOccasion: designById.get(String(item.customDesign))!.festivalOccasion,
                selectedProducts: designById.get(String(item.customDesign))!.selectedProducts,
              }
            : undefined
          : undefined,
        seller: sellerDoc?._id || item.seller,
        sellerName: sellerDoc?.storeName || item.sellerName || 'Shringarika Atelier',
        title: item.title,
        image: item.image,
        sizeLabel: item.sizeLabel || 'Size 4',
        color: item.color,
        quantity: qty,
        unitPrice,
        subtotal: itemSubtotal,
        commissionAmount,
        sellerEarning,
        itemStatus: 'confirmed' as const,
      });

      if (sellerDoc) {
        sellerDoc.totalSales += qty;
        sellerDoc.totalEarnings += sellerEarning;
        sellerDoc.payoutBalance += sellerEarning;
        await sellerDoc.save();
      }
    }

    for (const requirement of stockRequirements.values()) {
      const product = productById.get(requirement.productId)!;
      const variant = product.sizeVariants.find((size) => size.sizeLabel === requirement.sizeLabel)!;
      product.soldCount += requirement.quantity;
      variant.stock -= requirement.quantity;
      await product.save();
    }

    const shippingFee = subtotal >= 1499 ? 0 : 79;
    const totalAmount = subtotal + shippingFee;
    const orderNumber = `SHR-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const order = await Order.create({
      orderNumber,
      buyer: req.user!._id,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'razorpay' ? 'paid' : 'pending',
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      orderStatus: 'confirmed',
      trackingHistory: [
        {
          status: 'confirmed',
          message: 'Order received with blessings. Artisans notified for preparation.',
          timestamp: new Date(),
        },
      ],
    });

    if (cart && (!directItems || directItems.length === 0)) {
      cart.items = [];
      await cart.save();
    }

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my
router.get('/my', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user!._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('buyer', 'name email phone');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const isOwner = String(order.buyer._id || order.buyer) === String(req.user!._id);
    if (!isOwner && req.user!.role === 'buyer') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

export default router;

