import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IComment {
  author: Types.ObjectId;
  text: string;
  createdAt: Date;
}

export interface IPost extends Document {
  author: Types.ObjectId;
  type: 'milestone' | 'codered' | 'general';
  text: string;
  streamTag: string;
  upvotes: number;
  upvotedBy: Types.ObjectId[];
  comments: IComment[];
  createdAt: Date;
}

const CommentSchema: Schema = new Schema({
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const PostSchema: Schema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['milestone', 'codered', 'general'],
      required: true,
    },
    text: { type: String, required: true },
    streamTag: { type: String, default: '#all' },
    upvotes: { type: Number, default: 0 },
    upvotedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    comments: [CommentSchema],
  },
  { timestamps: true }
);

export default mongoose.model<IPost>('Post', PostSchema);
