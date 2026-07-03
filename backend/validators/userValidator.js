const { z } = require('zod');

const queryUserSchema = z.object({
  query: z
    .object({
      role: z.enum(['employee', 'manager', 'admin']).optional(),
      department: z.string().trim().optional(),
      isActive: z.enum(['true', 'false']).optional(),
      page: z.string().regex(/^\d+$/, 'Page must be a positive integer').optional(),
      limit: z.string().regex(/^\d+$/, 'Limit must be a positive integer').optional(),
    })
    .optional(),
});

const updateUserStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid User ID format'),
  }),
  body: z.object({
    isActive: z.boolean({ required_error: 'isActive boolean value is required' }),
  }),
});

module.exports = {
  queryUserSchema,
  updateUserStatusSchema,
};
