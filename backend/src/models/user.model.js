import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    cartData: { type: Object, default: {} },
  },
  { minimize: false, timestamps: true },
);

export const User = mongoose.models.user || mongoose.model("user", userSchema);
