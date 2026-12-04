import express from 'express';
import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { SellerProfile } from '../models/SellerProfile';
import { Review } from '../models/Review';
import { authenticate, authorizeRoles, AuthRequest } from '../middleware/auth';

const router = express.Router();

// GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const {
      category,
      festival,
      seller,
      size,
      minPrice,
      maxPrice,
      search,
      sort,
      bestseller,
      newArrival,
      handmade,
      completeSet,
      wholesale,
      limit = '40',
      page = '1',
    } = req.query;

    const filter: any = { approvalStatus: 'approved' };

    if (category && category !== 'all') filter.categorySlug = String(category);
    if (festival && festival !== 'all') filter.festivals = String(festival);
    if (seller && seller !== 'all') filter.seller = String(seller);
    if (size && size !== 'all') {
      filter['sizeVariants.sizeLabel'] = String(size);
    }
    if (minPrice || maxPrice) {
      filter.discountPrice = {};
      if (minPrice) filter.discountPrice.$gte = Number(minPrice);
      if (maxPrice) filter.discountPrice.$lte = Number(maxPrice);
    }
    if (bestseller === 'true') filter.isBestseller = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (handmade === 'true') filter.isHandmade = true;
    if (completeSet === 'true') filter.isCompleteSet = true;
    if (wholesale === 'true') filter.isWholesale = true;

    if (search) {
      const rx = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { title: rx },
        { titleHi: rx },
        { description: rx },
        { fabric: rx },
        { craftType: rx },
        { categorySlug: rx },
        { color: rx },
      ];
    }

    let sortObj: any = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortObj = { discountPrice: 1 };
        break;
      case 'price_desc':
        sortObj = { discountPrice: -1 };
        break;
      case 'popular':
        sortObj = { soldCount: -1, ratingAverage: -1 };
        break;
      case 'rating':
        sortObj = { ratingAverage: -1 };
        break;
      case 'newest':
      default:
        sortObj = { createdAt: -1 };
    }

    const lim = Math.min(Number(limit) || 40, 100);
    const pg = Math.max(Number(page) || 1, 1);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('seller', 'storeName slug city ratingAverage verificationStatus')
        .populate('category', 'name nameHi slug')
        .sort(sortObj)
        .skip((pg - 1) * lim)
        .limit(lim),
      Product.countDocuments(filter),
    ]);

    res.json({ products, total, page: pg, totalPages: Math.ceil(total / lim) });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:idOrSlug
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const param = req.params.idOrSlug;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(param);
    const query = isObjectId ? { _id: param } : { slug: param };

    const product = await Product.findOne(query)
      .populate('seller', 'storeName slug city tagline ratingAverage ratingCount verificationStatus logo')
      .populate('category', 'name nameHi slug')
      .populate({
        path: 'compatibleAccessories',
        select: 'title titleHi slug images price discountPrice discountPercent sizeVariants ratingAverage categorySlug',
        populate: { path: 'seller', select: 'storeName slug' },
      });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // If compatibleAccessories is empty, suggest jewellery / mukut / bansuri automatically
    let recommendations = product.compatibleAccessories || [];
    if (recommendations.length === 0) {
      recommendations = (await Product.find({
        _id: { $ne: product._id },
        approvalStatus: 'approved',
        categorySlug: { $in: ['jewellery-ornaments', 'mukut-morpankh', 'bansuri', 'mala-haar'] },
      })
        .populate('seller', 'storeName slug')
        .limit(4)) as any;
    }

    const reviews = await Review.find({ product: product._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({ product, recommendations, reviews });
  } catch (err) {
    next(err);
  }
});

// POST /api/products (Seller or Admin)
router.post('/', authenticate, authorizeRoles('seller', 'admin'), async (req: AuthRequest, res, next) => {
  try {
    const sellerProfile = await SellerProfile.findOne({ user: req.user!._id });
    if (!sellerProfile && req.user!.role !== 'admin') {
      return res.status(403).json({ message: 'Seller profile required' });
    }

    const categoryDoc = await Category.findOne({
      $or: [{ _id: req.body.category?.match(/^[0-9a-fA-F]{24}$/) ? req.body.category : undefined }, { slug: req.body.categorySlug }],
    });

    if (!categoryDoc) {
      return res.status(400).json({ message: 'Valid category is required' });
    }

    const price = Number(req.body.price);
    const discountPrice = Number(req.body.discountPrice || price);
    const discountPercent = price > 0 ? Math.round(((price - discountPrice) / price) * 100) : 0;

    const baseSlug = String(req.body.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-5)}`;

    const product = await Product.create({
      ...req.body,
      slug,
      seller: sellerProfile ? sellerProfile._id : req.body.seller,
      sellerUser: req.user!._id,
      category: categoryDoc._id,
      categorySlug: categoryDoc.slug,
      ...(req.body.tryOnAsset && {
        tryOnAsset: { ...req.body.tryOnAsset, approvalStatus: 'pending', reviewedAt: undefined },
      }),
      price,
      discountPrice,
      discountPercent,
      approvalStatus:
        req.user!.role === 'admin' || sellerProfile?.verificationStatus === 'approved'
          ? 'approved'
          : 'pending',
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id (Seller owner or Admin)
router.put('/:id', authenticate, authorizeRoles('seller', 'admin'), async (req: AuthRequest, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (req.user!.role !== 'admin' && String(product.sellerUser) !== String(req.user!._id)) {
      return res.status(403).json({ message: 'You can only edit your own products' });
    }

    const updates = { ...req.body };
    if (updates.tryOnAsset) {
      updates.tryOnAsset = {
        ...updates.tryOnAsset,
        approvalStatus: 'pending',
        reviewedAt: undefined,
      };
    }
    delete updates.seller;
    delete updates.sellerUser;
    if (updates.price !== undefined || updates.discountPrice !== undefined) {
      const p = Number(updates.price ?? product.price);
      const dp = Number(updates.discountPrice ?? product.discountPrice);
      updates.discountPercent = p > 0 ? Math.round(((p - dp) / p) * 100) : 0;
    }

    if (updates.categorySlug) {
      const cat = await Category.findOne({ slug: updates.categorySlug });
      if (cat) updates.category = cat._id;
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json({ product: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id
router.delete('/:id', authenticate, authorizeRoles('seller', 'admin'), async (req: AuthRequest, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (req.user!.role !== 'admin' && String(product.sellerUser) !== String(req.user!._id)) {
      return res.status(403).json({ message: 'You can only delete your own products' });
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;

