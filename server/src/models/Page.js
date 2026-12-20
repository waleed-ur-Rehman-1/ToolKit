import mongoose from 'mongoose';

const pageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    type: { type: String, required: true }, // bio | portfolio | dating
    content: { type: Object, required: true },
    editToken: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Page', pageSchema);