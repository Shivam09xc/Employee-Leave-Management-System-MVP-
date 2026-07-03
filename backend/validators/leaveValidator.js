const { z } = require('zod');

const applyLeaveSchema = z.object({
  body: z
    .object({
      leaveTypeId: z
        .string({ required_error: 'Leave Type ID is required' })
        .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId for leaveTypeId'),
      startDate: z
        .string({ required_error: 'Start date is required' })
        .refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid start date format (use YYYY-MM-DD)' }),
      endDate: z
        .string({ required_error: 'End date is required' })
        .refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid end date format (use YYYY-MM-DD)' }),
      reason: z
        .string({ required_error: 'Reason for leave is required' })
        .trim()
        .min(5, 'Please provide a descriptive reason (at least 5 characters)'),
      attachmentUrl: z
        .string()
        .url('Attachment URL must be a valid web link')
        .optional()
        .nullable(),
    })
    .refine(
      (data) => {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        return end >= start;
      },
      {
        message: 'End date must be greater than or equal to start date',
        path: ['endDate'],
      }
    ),
});

const approveLeaveSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Leave Request ID format'),
  }),
  body: z
    .object({
      managerComment: z.string().trim().optional(),
    })
    .optional(),
});

const rejectLeaveSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Leave Request ID format'),
  }),
  body: z.object({
    managerComment: z
      .string({ required_error: 'Rejection comment/reason is required' })
      .trim()
      .min(3, 'Please explain the reason for rejection (at least 3 characters)'),
  }),
});

const requestIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Leave Request ID format'),
  }),
});

const queryLeaveSchema = z.object({
  query: z
    .object({
      status: z.enum(['pending', 'approved', 'rejected', 'cancelled']).optional(),
      page: z.string().regex(/^\d+$/, 'Page must be a positive integer').optional(),
      limit: z.string().regex(/^\d+$/, 'Limit must be a positive integer').optional(),
      year: z.string().regex(/^\d{4}$/, 'Year must be a 4-digit number').optional(),
    })
    .optional(),
});

module.exports = {
  applyLeaveSchema,
  approveLeaveSchema,
  rejectLeaveSchema,
  requestIdParamSchema,
  queryLeaveSchema,
};
