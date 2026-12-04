import mongoose, { Document, Schema } from 'mongoose';

export interface IFestival extends Document {
  name: string;
  nameHi: string;
  slug: string;
  subtitle: string;
  description: string;
  descriptionHi: string;
  bannerImage: string;
  themeColor: string;
  accentColor: string;
  seasonOrMonth: string;
  displayOrder: number;
  isActive: boolean;
}

const festivalSchema = new Schema<IFestival>(
  {
    name: { type: String, required: true, trim: true },
    nameHi: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    descriptionHi: { type: String, default: '' },
    bannerImage: { type: String, required: true },
    themeColor: { type: String, default: '#702B38' },
    accentColor: { type: String, default: '#C49A50' },
    seasonOrMonth: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Festival = mongoose.model<IFestival>('Festival', festivalSchema);

