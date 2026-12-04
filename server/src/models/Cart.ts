import mongoose, { Document, Schema } from 'mongoose';

export interface ICartItem {
  _id?: mongoose.Types.ObjectId;
  itemType: 'product' | 'custom_design';
  product?: mongoose.Types.ObjectId;
  customDesign?: mongoose.Types.ObjectId;
  customDesignTitle?: string;
  seller?: mongoose.Types.ObjectId;
  sellerName: string;
  title: string;
  image: string;
  sizeLabel: string;
  color?: string;
  quantity: number;
  unitPrice: number;
}

export interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
  updatedAt: Date;
}

const cartItemSchema = new Schema<ICartItem>({
  itemType: { type: String, enum: ['product', 'custom_design'], default: 'product' },
  product: { type: Schema.Types.ObjectId, ref: 'Product' },
  customDesign: { type: Schema.Types.ObjectId, ref: 'CustomDesign' },
  customDesignTitle: String,
  seller: { type: Schema.Types.ObjectId, ref: 'SellerProfile' },
  sellerName: { type: String, default: 'Shringarika Atelier' },
  title: { type: String, required: true },
  image: { type: String, required: true },
  sizeLabel: { type: String, default: 'Size 4' },
  color: String,
  quantity: { type: Number, required: true, min: 1, default: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
});

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

export const Cart = mongoose.model<ICart>('Cart', cartSchema);

