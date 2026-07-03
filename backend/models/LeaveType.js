const mongoose = require('mongoose');

const leaveTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Leave type name is required'],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Leave type code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [10, 'Code cannot exceed 10 characters'],
    },
    defaultDays: {
      type: Number,
      required: [true, 'Default annual allocation days is required'],
      min: [0, 'Default days cannot be negative'],
    },
    isPaid: {
      type: Boolean,
      default: true,
    },
    requiresAttachment: {
      type: Boolean,
      default: false,
      description: 'True if medical certificate or documentation is required (e.g. Sick Leave > 2 days)',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const LeaveType = mongoose.model('LeaveType', leaveTypeSchema);

module.exports = LeaveType;
