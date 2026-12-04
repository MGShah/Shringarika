import mongoose, { Document, Schema } from 'mongoose';

export interface IOrderItem {
  _id?: mongoose.Types.ObjectId;
  itemType: 'product' | 'custom_design';
  product?: mongoose.Types.ObjectId;
  customDesign?: mongoose.Types.ObjectId;
  customDesignSnapshot?: Record<string, unknown>;
  seller: mongoose.Types.ObjectId;
  sellerName: string;
  title: string;
  image: string;
  sizeLabel: string;
  color?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  commissionAmount: number;
  sellerEarning: number;
  itemStatus: 'pending' | 'confirmed' | 'crafting' | 'shipped' | 'delivered' | 'cancelled';
}

export interface IOrder extends Document {
  orderNumber: string;
  buyer: mongoose.Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  orderStatus: 'placed' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingHistory: {
    status: string;
    message: string;
    timestamp: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>({
  itemType: { type: String, enum: ['product', 'custom_design'], default: 'product' },
  product: { type: Schema.Types.ObjectId, ref: 'Product' },
  customDesign: { type: Schema.Types.ObjectId, ref: 'CustomDesign' },
  customDesignSnapshot: { type: Schema.Types.Mixed },
  seller: { type: Schema.Types.ObjectId, ref: 'SellerProfile', required: true },
  sellerName: { type: String, required: true },
  title: { type: String, required: true },
  image: { type: String, required: true },
  sizeLabel: { type: String, default: 'Size 4' },
  color: String,
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  subtotal: { type: Number, required: true },
  commissionAmount: { type: Number, default: 0 },
  sellerEarning: { type: Number, default: 0 },
  itemStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'crafting', 'shipped', 'delivered', 'cancelled'],
    default: 'confirmed',
  },
});

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    buyer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      line2: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['razorpay', 'cod'], default: 'razorpay' },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    orderStatus: {
      type: String,
      enum: ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
    },
    trackingHistory: [
      {
        status: String,
        message: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);

