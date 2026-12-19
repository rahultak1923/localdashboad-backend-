const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Blog description is required'],
    },
    image: {
      type: String,
      required: [true, 'Blog image is required'],
    },
    cloudinaryId: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Draft'],
      default: 'Active',
    },
    authorName: {
      type: String,
      default: 'Admin',
    },
    authorRole: {
      type: String,
      default: 'admin',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Blog', blogSchema);