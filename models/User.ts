// models/User.ts - User schema with promise-based async hook (no 'next')
import mongoose, { Document, Model, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;  // Hashed
  role: 'admin' | 'vendor' | 'customer';
  isActive: boolean;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema: Schema<IUser> = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email'],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['admin', 'vendor', 'customer'], required: true, default: 'customer' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }  // Auto createdAt/updatedAt
);

// Promise-based async pre-save hook (no 'next'—Mongoose awaits this)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;  // Early exit—no hashing needed
  }

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    throw new Error(`Password hashing failed: ${(error as Error).message}`);  // Mongoose will catch & throw
  }
});

// Compare passwords for login
userSchema.methods.comparePassword = async function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

// Conditional model creation (fixes overwrite error)
const User = (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>('User', userSchema);

export default User;