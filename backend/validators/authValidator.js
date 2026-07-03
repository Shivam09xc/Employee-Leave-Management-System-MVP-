const { z } = require('zod');

const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .email('Please provide a valid email address'),
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password cannot be empty'),
  }),
});

const registerSchema = z.object({
  body: z.object({
    employeeId: z
      .string({ required_error: 'Employee ID is required' })
      .trim()
      .min(3, 'Employee ID must be at least 3 characters')
      .regex(/^[A-Z0-9_-]+$/i, 'Employee ID must contain only alphanumeric characters, hyphens, or underscores'),
    firstName: z
      .string({ required_error: 'First name is required' })
      .trim()
      .min(2, 'First name must be at least 2 characters'),
    lastName: z
      .string({ required_error: 'Last name is required' })
      .trim()
      .min(2, 'Last name must be at least 2 characters'),
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .email('Please provide a valid email address'),
    password: z
      .string({ required_error: 'Password is required' })
      .min(6, 'Password must be at least 6 characters long'),
    role: z
      .enum(['employee', 'manager', 'admin'], {
        errorMap: () => ({ message: 'Role must be employee, manager, or admin' }),
      })
      .default('employee'),
    department: z
      .string({ required_error: 'Department is required' })
      .trim()
      .min(2, 'Department name must be at least 2 characters'),
    managerId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId for managerId')
      .optional()
      .nullable(),
  }),
});

const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().optional(),
  }).optional(),
});

module.exports = {
  loginSchema,
  registerSchema,
  refreshSchema,
};
