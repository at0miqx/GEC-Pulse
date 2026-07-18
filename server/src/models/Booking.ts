import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IBooking extends Document {
  student: Types.ObjectId;
  mentor: Types.ObjectId;
  timeSlot: string;
  location: string;
  status: 'confirmed' | 'completed';
  createdAt: Date;
}

const BookingSchema: Schema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    timeSlot: { type: String, required: true },
    location: { type: String, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'completed'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

export default mongoose.model<IBooking>('Booking', BookingSchema);
