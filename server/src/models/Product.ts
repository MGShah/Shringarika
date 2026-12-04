import mongoose, { Document, Schema } from 'mongoose';

export interface ISizeVariant {
  sizeLabel: string;
  measurements: string;
  priceAdjustment: number;
  stock: number;
}

export type TryOnLayer =
  | 'poshak'
  | 'necklace'
  | 'earrings'
  | 'mukut'
  | 'morpankh'
  | 'bansuri'
  | 'mala'
  | 'ornament';

export interface ITryOnAlignment {
  sizeLabel: string;
  url?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface ITryOnAsset {
  url: string;
  layer: TryOnLayer;
  color?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  alignments: ITryOnAlignment[];
  reviewedAt?: Date;
}

export interface IProduct extends Document {
  seller: mongoose.Types.ObjectId;
  sellerUser: mongoose.Types.ObjectId;
  title: string;
  titleHi: string;
  slug: string;
  description: string;
  descriptionHi: string;
  category: mongoose.Types.ObjectId;
  categorySlug: string;
  festivals: string[];
  images: string[];
  price: number;
  discountPrice: number;
  discountPercent: number;
  fabric: string;
  material: string;
  craftType: string;
  color: string;
  availableColors: string[];
  sizeVariants: ISizeVariant[];
  tryOnAsset?: ITryOnAsset;
  compatibleAccessories: mongoose.Types.ObjectId[];
  isHandmade: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isCompleteSet: boolean;
  isWholesale: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  ratingAverage: number;
  ratingCount: number;
  soldCount: number;
  deliveryDays: number;
  createdAt: Date;
  updatedAt: Date;
}

const sizeVariantSchema = new Schema<ISizeVariant>({
  sizeLabel: { type: String, required: true },
  measurements: { type: String, default: 'Standard idol fit' },
  priceAdjustment: { type: Number, default: 0 },
  stock: { type: Number, default: 10 },
});

const tryOnAlignmentSchema = new Schema<ITryOnAlignment>(
  {
    sizeLabel: { type: String, required: true },
    url: String,
    x: { type: Number, min: 0, max: 100, required: true },
    y: { type: Number, min: 0, max: 100, required: true },
    width: { type: Number, min: 1, max: 100, required: true },
    height: { type: Number, min: 1, max: 100, required: true },
    rotation: { type: Number, min: -180, max: 180, default: 0 },
  },
  { _id: false }
);

const tryOnAssetSchema = new Schema<ITryOnAsset>(
  {
    url: { type: String, required: true },
    layer: {
      type: String,
      enum: ['poshak', 'necklace', 'earrings', 'mukut', 'morpankh', 'bansuri', 'mala', 'ornament'],
      required: true,
    },
    color: String,
    approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    alignments: { type: [tryOnAlignmentSchema], default: [] },
    reviewedAt: Date,
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    seller: { type: Schema.Types.ObjectId, ref: 'SellerProfile', required: true },
    sellerUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    titleHi: { type: String, default: '' },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    descriptionHi: { type: String, default: '' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    categorySlug: { type: String, required: true, index: true },
    festivals: [{ type: String, index: true }],
    images: [{ type: String, required: true }],
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0 },
    fabric: { type: String, default: 'Pure Silk & Velvet' },
    material: { type: String, default: 'Zardozi, Kundan & Pearls' },
    craftType: { type: String, default: 'Handcrafted in Vrindavan' },
    color: { type: String, default: 'Royal Maroon & Gold' },
    availableColors: [{ type: String }],
    sizeVariants: [sizeVariantSchema],
    tryOnAsset: { type: tryOnAssetSchema, default: undefined },
    compatibleAccessories: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    isHandmade: { type: Boolean, default: true },
    isBestseller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isCompleteSet: { type: Boolean, default: false },
    isWholesale: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
      index: true,
    },
    ratingAverage: { type: Number, default: 4.8 },
    ratingCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    deliveryDays: { type: Number, default: 4 },
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text', fabric: 'text', craftType: 'text', color: 'text' });

export const Product = mongoose.model<IProduct>('Product', productSchema);

