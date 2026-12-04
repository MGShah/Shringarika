import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomDesignProduct {
  product: mongoose.Types.ObjectId;
  sizeLabel: string;
  quantity: number;
  color?: string;
}

export interface ICustomDesign extends Document {
  user: mongoose.Types.ObjectId;
  seller?: mongoose.Types.ObjectId;
  title: string;
  krishnaType: string;
  idolMaterial: string;
  idolSize: string;
  customMeasurements?: {
    heightInches?: number;
    chestInches?: number;
    waistInches?: number;
    shoulderInches?: number;
  };
  fabric: string;
  primaryColor: string;
  secondaryColor: string;
  ornamentColor: string;
  pattern: string;
  embroidery: string;
  poshakStyle: string;
  jewelleryOptions: string[];
  bansuriStyle: string;
  pichwaiBackground: string;
  festivalOccasion: string;
  selectedProducts: ICustomDesignProduct[];
  referenceImages: string[];
  notes: string;
  estimatedPrice: number;
  status: 'draft' | 'saved' | 'submitted_to_seller' | 'in_progress' | 'completed';
  sellerQuoteNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const customDesignSchema = new Schema<ICustomDesign>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seller: { type: Schema.Types.ObjectId, ref: 'SellerProfile' },
    title: { type: String, required: true, trim: true },
    krishnaType: { type: String, default: 'Laddu Gopal Ji (Seated)' },
    idolMaterial: { type: String, default: 'Brass / Ashtadhatu' },
    idolSize: { type: String, required: true, default: 'Size 4' },
    customMeasurements: {
      heightInches: Number,
      chestInches: Number,
      waistInches: Number,
      shoulderInches: Number,
    },
    fabric: { type: String, required: true },
    primaryColor: { type: String, required: true },
    secondaryColor: { type: String, default: '#C49A50' },
    ornamentColor: { type: String, default: '#D4A853' },
    pattern: { type: String, required: true },
    embroidery: { type: String, required: true },
    poshakStyle: { type: String, required: true },
    jewelleryOptions: [{ type: String }],
    bansuriStyle: { type: String, default: 'None' },
    pichwaiBackground: { type: String, default: 'None' },
    festivalOccasion: { type: String, default: 'Daily Seva' },
    selectedProducts: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        sizeLabel: { type: String, required: true },
        quantity: { type: Number, min: 1, default: 1 },
        color: String,
      },
    ],
    referenceImages: [{ type: String }],
    notes: { type: String, default: '' },
    estimatedPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['draft', 'saved', 'submitted_to_seller', 'in_progress', 'completed'],
      default: 'saved',
    },
    sellerQuoteNote: String,
  },
  { timestamps: true }
);

export const CustomDesign = mongoose.model<ICustomDesign>('CustomDesign', customDesignSchema);

