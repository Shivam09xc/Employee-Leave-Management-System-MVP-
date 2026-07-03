const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    leaveTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LeaveType',
      required: [true, 'Leave Type ID is required'],
      index: true,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [2020, 'Year must be valid'],
      max: [2100, 'Year must be valid'],
    },
    totalAllocated: {
      type: Number,
      required: [true, 'Total allocated leave days is required'],
      min: [0, 'Allocated days cannot be negative'],
      default: 0,
    },
    used: {
      type: Number,
      required: true,
      min: [0, 'Used days cannot be negative'],
      default: 0,
    },
    pending: {
      type: Number,
      required: true,
      min: [0, 'Pending days cannot be negative'],
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

// Enforce unique balance record per employee, leave type, and year
leaveBalanceSchema.index({ userId: 1, leaveTypeId: 1, year: 1 }, { unique: true });

// Virtual property for dynamically calculated available balance
leaveBalanceSchema.virtual('available').get(function () {
  const availableDays = this.totalAllocated - this.used - this.pending;
  return Math.max(0, availableDays); // Ensure it doesn't go below 0 in edge cases
});

const LeaveBalance = mongoose.model('LeaveBalance', leaveBalanceSchema);

module.exports = LeaveBalance;
