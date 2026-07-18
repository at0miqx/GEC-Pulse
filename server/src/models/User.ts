import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  empId: string;
  name: string;
  phase: string;
  stream: string;
  aggregateScore: number;
  assignmentsCompleted: number;
  totalAssignments: number;
  karmaXp: number;
  isFrontrunner: boolean;
  avatarUrl: string;
}

const UserSchema: Schema = new Schema(
  {
    empId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phase: { type: String, required: true },
    stream: { type: String, required: true },
    aggregateScore: { type: Number, required: true, default: 0 },
    assignmentsCompleted: { type: Number, required: true, default: 0 },
    totalAssignments: { type: Number, required: true, default: 0 },
    karmaXp: { type: Number, required: true, default: 0 },
    isFrontrunner: { type: Boolean, required: true, default: false },
    avatarUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
