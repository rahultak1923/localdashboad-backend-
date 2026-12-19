const mongoose = require('mongoose');

const seoTaskSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
      default: 'General Client',
    },
    title: {
      type: String,
      required: [true, 'SEO task title is required'],
      trim: true,
    },
   description: {
      type: String,
      trim: true,
      default: '',
    },
    editReasons: [
      {
        text: { type: String, trim: true, required: true },
        addedBy: { type: String, trim: true, default: '' },
        addedAt: { type: String, default: '' },
      },
    ],
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    assignedDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    dueDate: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['assigned', 'ongoing', 'done'],
      default: 'assigned',
    },
    isRecurringDaily: {
      type: Boolean,
      default: false,
    },
    recurringGroupId: {
      type: String,
      trim: true,
      default: '',
    },
    assignedToName: {
      type: String,
      required: [true, 'Assigned SEO employee name is required'],
      trim: true,
    },
    assignedToEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    assignedToDepartment: {
      type: String,
      trim: true,
      default: 'SEO',
    },
    createdByName: {
      type: String,
      trim: true,
      default: 'User',
    },
    createdByEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    movedByName: {
      type: String,
      trim: true,
      default: '',
    },
    movedByEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    movedByRole: {
      type: String,
      trim: true,
      default: '',
    },
    movedAt: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SeoTask', seoTaskSchema);