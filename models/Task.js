const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
      default: 'General Client',
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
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
    dueDate: {
      type: String,
      default: '',
    },
    createdDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    status: {
      type: String,
      enum: ['assigned', 'ongoing', 'done'],
      default: 'assigned',
    },
    postingStage: {
      type: String,
      enum: ['assigned', 'received', 'posting'],
      default: 'assigned',
    },
    assignedToName: {
      type: String,
      required: [true, 'Assigned employee name is required'],
      trim: true,
    },
    assignedToEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    assignedToRole: {
      type: String,
      trim: true,
      default: 'Employee',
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
    postedByName: {
      type: String,
      trim: true,
      default: '',
    },
    postedByEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    postedByRole: {
      type: String,
      trim: true,
      default: '',
    },
    postedAt: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);