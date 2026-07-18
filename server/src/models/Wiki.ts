import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IWiki extends Document {
  author: Types.ObjectId;
  title: string;
  category: 'fa1-blueprint' | 'grading-script' | 'common-errors' | 'stream-strategy';
  content: string;
  upvotes: number;
  createdAt: Date;
}

const WikiSchema: Schema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ['fa1-blueprint', 'grading-script', 'common-errors', 'stream-strategy'],
      required: true,
    },
    content: { type: String, required: true },
    upvotes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IWiki>('Wiki', WikiSchema);
