import mongoose, { Document, Schema } from 'mongoose';

export interface IComplaint extends Document {
  user: mongoose.Types.ObjectId;
  order?: mongoose.Types.ObjectId;
  seller?: mongoose.Types.ObjectId;
  type: 'complaint' | 'refund';
  subject: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'refunded';
  adminNotes: string;
  refundAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

const complaintSchema = new Schema<IComplaint>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order' },
    seller: { type: Schema.Types.ObjectId, ref: 'SellerProfile' },
    type: { type: String, enum: ['complaint', 'refund'], default: 'complaint' },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved', 'refunded'],
      default: 'open',
    },
    adminNotes: { type: String, default: '' },
    refundAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Complaint = mongoose.model<IComplaint>('Complaint', complaintSchema);

