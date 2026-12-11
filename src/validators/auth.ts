import { z } from '@hono/zod-openapi';

const normalizedEmail = z
  .string()
  .trim()
  .toLowerCase()
  .email('Valid email is required');

export const RegisterSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80).openapi({
      example: 'Alice Johnson',
    }),
    email: normalizedEmail.openapi({ example: 'alice@devjobs.dev' }),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(128)
      .openapi({ example: 'Password123!' }),
  })
  .openapi('RegisterInput');

export const LoginSchema = z
  .object({
    email: normalizedEmail.openapi({ example: 'alice@devjobs.dev' }),
    password: z.string().min(1, 'Password is required').openapi({ example: 'Password123!' }),
  })
  .openapi('LoginInput');
