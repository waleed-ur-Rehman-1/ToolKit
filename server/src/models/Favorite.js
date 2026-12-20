import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slug: { type: String, required: true },
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, slug: 1 }, { unique: true });

export default mongoose.model('Favorite', favoriteSchema);