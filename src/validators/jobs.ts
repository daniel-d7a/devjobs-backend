import { z } from '@hono/zod-openapi';
import {
  ExperienceLevelEnum,
  httpUrlSchema,
  JobCategoryEnum,
  JobTypeEnum,
  optionalHttpUrlSchema,
} from './common';

const baseJobFields = {
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(100).openapi({
    example: 'Senior Frontend Engineer',
  }),
  companyName: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(80)
    .openapi({ example: 'Acme Tech' }),
  companyLogo: optionalHttpUrlSchema.openapi({ example: 'https://acme.dev/logo.png' }),
  companyWebsite: optionalHttpUrlSchema.openapi({ example: 'https://acme.dev' }),
  location: z.string().trim().min(2, 'Location is required').max(100).openapi({
    example: 'Cairo, Egypt',
  }),
  isRemote: z.boolean().default(false).openapi({ example: true }),
  jobType: JobTypeEnum.openapi({ example: 'full-time' }),
  category: JobCategoryEnum.openapi({ example: 'frontend' }),
  experienceLevel: ExperienceLevelEnum.openapi({ example: 'senior' }),
  salaryMin: z
    .number()
    .int()
    .positive('Minimum salary must be positive')
    .nullable()
    .optional()
    .openapi({ example: 80000 }),
  salaryMax: z
    .number()
    .int()
    .positive('Maximum salary must be positive')
    .nullable()
    .optional()
    .openapi({ example: 120000 }),
  currency: z
    .string()
    .trim()
    .min(3)
    .max(5)
    .default('USD')
    .transform((v) => v.toUpperCase())
    .openapi({ example: 'USD' }),
  description: z
    .string()
    .trim()
    .min(30, 'Description must be at least 30 characters')
    .max(10000)
    .openapi({
      example:
        'We are looking for a Senior Frontend Engineer to lead our Next.js and TypeScript web platform.',
    }),
  requirements: z
    .array(z.string().trim().min(1))
    .min(1, 'At least one requirement is required')
    .max(30)
    .openapi({ example: ['4+ years TypeScript', 'Experience with Next.js App Router'] }),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .min(1, 'At least one tag is required')
    .max(8, 'Maximum 8 tags allowed')
    .openapi({ example: ['React', 'Next.js', 'TypeScript'] }),
  applyUrl: httpUrlSchema.openapi({ example: 'https://acme.dev/careers/frontend' }),
};

const salaryRefinement = (data: { salaryMin?: number | null; salaryMax?: number | null }) => {
  if (
    data.salaryMin != null &&
    data.salaryMax != null &&
    data.salaryMax < data.salaryMin
  ) {
    return false;
  }
  return true;
};

export const CreateJobSchema = z
  .object(baseJobFields)
  .refine(salaryRefinement, {
    message: 'Maximum salary must be greater than or equal to minimum salary',
    path: ['salaryMax'],
  })
  .openapi('CreateJobInput');

export const UpdateJobSchema = z
  .object(baseJobFields)
  .refine(salaryRefinement, {
    message: 'Maximum salary must be greater than or equal to minimum salary',
    path: ['salaryMax'],
  })
  .openapi('UpdateJobInput');

export const JobsQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .optional()
    .openapi({ param: { name: 'q', in: 'query' }, description: 'Search title, company, or tags' }),
  category: JobCategoryEnum.optional().openapi({
    param: { name: 'category', in: 'query' },
    description: 'Filter by category',
  }),
  jobType: JobTypeEnum.optional().openapi({
    param: { name: 'jobType', in: 'query' },
    description: 'Filter by job type',
  }),
  location: z
    .string()
    .trim()
    .optional()
    .openapi({
      param: { name: 'location', in: 'query' },
      description: 'Substring match on location (or "remote" for remote jobs)',
    }),
  remote: z
    .enum(['true', 'false'])
    .optional()
    .openapi({
      param: { name: 'remote', in: 'query' },
      description: 'Filter by remote availability',
    }),
  ids: z
    .string()
    .trim()
    .optional()
    .openapi({
      param: { name: 'ids', in: 'query' },
      description: 'Comma-separated list of job IDs (max 50)',
    }),
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1)
    .openapi({ param: { name: 'page', in: 'query' }, example: 1 }),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(12)
    .openapi({ param: { name: 'limit', in: 'query' }, example: 12 }),
});

export const JobIdParamSchema = z.object({
  id: z.string().min(1).openapi({
    param: { name: 'id', in: 'path' },
    example: '550e8400-e29b-41d4-a716-446655440000',
  }),
});

export const SavedJobIdParamSchema = z.object({
  jobId: z.string().min(1).openapi({
    param: { name: 'jobId', in: 'path' },
    example: '550e8400-e29b-41d4-a716-446655440000',
  }),
});
