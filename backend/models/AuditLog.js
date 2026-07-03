const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Actor User ID is required'],
      index: true,
    },
    action: {
      type: String,
      required: [true, 'Audit action type is required'],
      uppercase: true,
      trim: true,
      index: true,
    },
    entity: {
      type: String,
      required: [true, 'Target entity is required'],
      enum: ['LeaveRequest', 'LeaveBalance', 'User', 'LeaveType'],
      index: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Target entity ID is required'],
      index: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      trim: true,
      default: '127.0.0.1',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false, // Using explicit timestamp field
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Prevent updates or deletions on audit logs to ensure immutability
auditLogSchema.pre('findOneAndUpdate', function (next) {
  next(new Error('Audit logs are immutable and cannot be modified.'));
});
auditLogSchema.pre('updateOne', function (next) {
  next(new Error('Audit logs are immutable and cannot be modified.'));
});
auditLogSchema.pre('deleteOne', function (next) {
  next(new Error('Audit logs are immutable and cannot be deleted.'));
});

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
