import { z } from '@hono/zod-openapi';

export const JobTypeEnum = z.enum(['full-time', 'part-time', 'contract', 'internship']);
export const JobCategoryEnum = z.enum([
  'frontend',
  'backend',
  'fullstack',
  'mobile',
  'devops',
  'ai-ml',
]);
export const ExperienceLevelEnum = z.enum(['junior', 'mid', 'senior', 'lead']);

export const httpUrlSchema = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must use http or https protocol' }
  );

export const optionalHttpUrlSchema = z
  .union([httpUrlSchema, z.literal(''), z.null()])
  .optional()
  .transform((val) => (val === '' || val === undefined ? null : val));

export const CompanySchema = z
  .object({
    name: z.string().openapi({ example: 'Vercel' }),
    logo: z.string().nullable().optional().openapi({ example: 'https://vercel.com/favicon.ico' }),
    website: z.string().nullable().optional().openapi({ example: 'https://vercel.com' }),
  })
  .openapi('Company');

export const JobSchema = z
  .object({
    id: z.string().openapi({ example: '550e8400-e29b-41d4-a716-446655440000' }),
    userId: z.string().openapi({ example: '111e8400-e29b-41d4-a716-446655440000' }),
    title: z.string().openapi({ example: 'Senior Frontend Engineer' }),
    company: CompanySchema,
    location: z.string().openapi({ example: 'Cairo, Egypt' }),
    isRemote: z.boolean().openapi({ example: true }),
    jobType: JobTypeEnum.openapi({ example: 'full-time' }),
    category: JobCategoryEnum.openapi({ example: 'frontend' }),
    experienceLevel: ExperienceLevelEnum.openapi({ example: 'senior' }),
    salaryMin: z.number().int().nullable().optional().openapi({ example: 90000 }),
    salaryMax: z.number().int().nullable().optional().openapi({ example: 130000 }),
    currency: z.string().openapi({ example: 'USD' }),
    description: z.string().openapi({
      example: 'Build fast, accessible web applications using Next.js and TypeScript.',
    }),
    requirements: z
      .array(z.string())
      .openapi({ example: ['5+ years React/TypeScript', 'Strong CSS skills'] }),
    tags: z.array(z.string()).openapi({ example: ['Next.js', 'TypeScript', 'Tailwind'] }),
    applyUrl: z.string().openapi({ example: 'https://vercel.com/careers' }),
    createdAt: z.string().openapi({ example: '2026-01-15T10:00:00.000Z' }),
    updatedAt: z.string().openapi({ example: '2026-01-15T10:00:00.000Z' }),
  })
  .openapi('Job');

export const AuthUserSchema = z
  .object({
    id: z.string().openapi({ example: '111e8400-e29b-41d4-a716-446655440000' }),
    name: z.string().openapi({ example: 'Alice Johnson' }),
    email: z.string().email().openapi({ example: 'alice@devjobs.dev' }),
    createdAt: z.string().openapi({ example: '2026-01-01T00:00:00.000Z' }),
  })
  .openapi('AuthUser');

export const ApiErrorSchema = z
  .object({
    error: z.string().openapi({ example: 'Resource not found' }),
    details: z.record(z.string(), z.array(z.string())).optional(),
  })
  .openapi('ApiError');

export const PaginationMetaSchema = z
  .object({
    page: z.number().int().openapi({ example: 1 }),
    limit: z.number().int().openapi({ example: 12 }),
    total: z.number().int().openapi({ example: 24 }),
    totalPages: z.number().int().openapi({ example: 2 }),
  })
  .openapi('PaginationMeta');
