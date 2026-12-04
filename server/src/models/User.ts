import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface ISavedMeasurement {
  _id?: mongoose.Types.ObjectId;
  label: string;
  idolSize: string;
  heightInches?: number;
  chestInches?: number;
  waistInches?: number;
  shoulderInches?: number;
  notes?: string;
}

export interface IAddress {
  _id?: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'buyer' | 'seller' | 'admin';
  phone?: string;
  avatar?: string;
  language: 'en' | 'hi';
  savedMeasurements: ISavedMeasurement[];
  wishlist: mongoose.Types.ObjectId[];
  addresses: IAddress[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const savedMeasurementSchema = new Schema<ISavedMeasurement>({
  label: { type: String, required: true, trim: true },
  idolSize: { type: String, required: true },
  heightInches: Number,
  chestInches: Number,
  waistInches: Number,
  shoulderInches: Number,
  notes: String,
});

const addressSchema = new Schema<IAddress>({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  line1: { type: String, required: true },
  line2: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['buyer', 'seller', 'admin'], default: 'buyer' },
    phone: { type: String, trim: true },
    avatar: { type: String, default: '' },
    language: { type: String, enum: ['en', 'hi'], default: 'en' },
    savedMeasurements: [savedMeasurementSchema],
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    addresses: [addressSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model<IUser>('User', userSchema);

