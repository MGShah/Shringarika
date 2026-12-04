import mongoose, { Document, Schema } from 'mongoose';

export interface IPayoutEntry {
  _id?: mongoose.Types.ObjectId;
  amount: number;
  status: 'requested' | 'processed';
  reference: string;
  paidAt: Date;
}

export interface ISellerProfile extends Document {
  user: mongoose.Types.ObjectId;
  storeName: string;
  slug: string;
  tagline: string;
  description: string;
  city: string;
  address: string;
  logo: string;
  bannerImage: string;
  gstNumber?: string;
  panNumber?: string;
  bankDetails: {
    accountHolder?: string;
    accountNumberMasked?: string;
    ifsc?: string;
  };
  specialties: string[];
  verificationStatus: 'pending' | 'approved' | 'rejected';
  commissionRate: number;
  ratingAverage: number;
  ratingCount: number;
  totalSales: number;
  totalEarnings: number;
  payoutBalance: number;
  payoutHistory: IPayoutEntry[];
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const sellerProfileSchema = new Schema<ISellerProfile>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    storeName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    tagline: { type: String, default: 'Handcrafted with Vrindavan Bhakti' },
    description: { type: String, default: '' },
    city: { type: String, default: 'Vrindavan' },
    address: { type: String, default: '' },
    logo: { type: String, default: '' },
    bannerImage: { type: String, default: '' },
    gstNumber: String,
    panNumber: String,
    bankDetails: {
      accountHolder: String,
      accountNumberMasked: String,
      ifsc: String,
    },
    specialties: [{ type: String }],
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    commissionRate: { type: Number, default: 10 },
    ratingAverage: { type: Number, default: 4.8 },
    ratingCount: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    payoutBalance: { type: Number, default: 0 },
    payoutHistory: [
      {
        amount: Number,
        status: { type: String, enum: ['requested', 'processed'], default: 'processed' },
        reference: String,
        paidAt: { type: Date, default: Date.now },
      },
    ],
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const SellerProfile = mongoose.model<ISellerProfile>('SellerProfile', sellerProfileSchema);

