import { createRoute, z } from '@hono/zod-openapi';
import { and, count, desc, eq, inArray, like, or, type SQL } from 'drizzle-orm';
import { createDb } from '../db';
import { jobs } from '../db/schema';
import { mapJobRowToJob } from '../lib/mapper';
import { createOpenAPIApp } from '../lib/openapi';
import { requireAuth } from '../middleware/auth';
import { ApiErrorSchema, JobSchema, PaginationMetaSchema } from '../validators/common';
import {
  CreateJobSchema,
  JobIdParamSchema,
  JobsQuerySchema,
  UpdateJobSchema,
} from '../validators/jobs';

const jobRoutes = createOpenAPIApp();

// 1. GET /api/jobs (Public, filtered & paginated)
const listJobsRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Jobs'],
  summary: 'List and filter jobs with pagination',
  request: {
    query: JobsQuerySchema,
  },
  responses: {
    200: {
      description: 'Paginated list of jobs',
      content: {
        'application/json': {
          schema: z.object({
            jobs: z.array(JobSchema),
            total: z.number().int(),
            pagination: PaginationMetaSchema,
          }),
        },
      },
    },
    400: {
      description: 'Invalid query parameters',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

jobRoutes.openapi(listJobsRoute, async (c) => {
  const { q, category, jobType, location, remote, ids, page, limit } = c.req.valid('query');
  const db = createDb(c.env.DB);

  const conditions: SQL[] = [];

  if (q) {
    const pattern = `%${q}%`;
    const searchCondition = or(
      like(jobs.title, pattern),
      like(jobs.companyName, pattern),
      like(jobs.tags, pattern)
    );
    if (searchCondition) conditions.push(searchCondition);
  }

  if (category) {
    conditions.push(eq(jobs.category, category));
  }

  if (jobType) {
    conditions.push(eq(jobs.jobType, jobType));
  }

  if (remote === 'true') {
    conditions.push(eq(jobs.isRemote, true));
  } else if (remote === 'false') {
    conditions.push(eq(jobs.isRemote, false));
  }

  if (location) {
    if (location.toLowerCase() === 'remote') {
      conditions.push(eq(jobs.isRemote, true));
    } else {
      conditions.push(like(jobs.location, `%${location}%`));
    }
  }

  if (ids) {
    const idList = ids
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)
      .slice(0, 50);
    if (idList.length > 0) {
      conditions.push(inArray(jobs.id, idList));
    }
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (page - 1) * limit;

  const [rows, totalRow] = await Promise.all([
    db
      .select()
      .from(jobs)
      .where(whereClause)
      .orderBy(desc(jobs.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(jobs).where(whereClause).get(),
  ]);

  const total = totalRow?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return c.json(
    {
      jobs: rows.map(mapJobRowToJob),
      total,
      pagination: { page, limit, total, totalPages },
    },
    200
  );
});

// 2. GET /api/jobs/mine (Required Auth — MUST be registered before /:id)
const listMyJobsRoute = createRoute({
  method: 'get',
  path: '/mine',
  tags: ['Jobs'],
  summary: 'List jobs posted by the authenticated user',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  responses: {
    200: {
      description: 'User posted jobs',
      content: { 'application/json': { schema: z.object({ jobs: z.array(JobSchema) }) } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

jobRoutes.openapi(listMyJobsRoute, async (c) => {
  const authUser = c.get('user');
  const db = createDb(c.env.DB);

  const rows = await db
    .select()
    .from(jobs)
    .where(eq(jobs.userId, authUser.sub))
    .orderBy(desc(jobs.createdAt));

  return c.json({ jobs: rows.map(mapJobRowToJob) }, 200);
});

// 3. GET /api/jobs/:id (Public)
const getJobRoute = createRoute({
  method: 'get',
  path: '/{id}',
  tags: ['Jobs'],
  summary: 'Get a single job by ID',
  request: {
    params: JobIdParamSchema,
  },
  responses: {
    200: {
      description: 'Job details',
      content: { 'application/json': { schema: z.object({ job: JobSchema }) } },
    },
    404: {
      description: 'Job not found',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

jobRoutes.openapi(getJobRoute, async (c) => {
  const { id } = c.req.valid('param');
  const db = createDb(c.env.DB);

  const row = await db.select().from(jobs).where(eq(jobs.id, id)).get();
  if (!row) {
    return c.json({ error: 'Job not found' }, 404);
  }

  return c.json({ job: mapJobRowToJob(row) }, 200);
});

// 4. POST /api/jobs (Required Auth)
const createJobRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Jobs'],
  summary: 'Create a new job listing',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  request: {
    body: {
      required: true,
      content: { 'application/json': { schema: CreateJobSchema } },
    },
  },
  responses: {
    201: {
      description: 'Job created',
      content: { 'application/json': { schema: z.object({ job: JobSchema }) } },
    },
    400: {
      description: 'Validation failed',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

jobRoutes.openapi(createJobRoute, async (c) => {
  const authUser = c.get('user');
  const input = c.req.valid('json');
  const db = createDb(c.env.DB);

  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  const newRow = {
    id,
    userId: authUser.sub,
    title: input.title,
    companyName: input.companyName,
    companyLogo: input.companyLogo ?? null,
    companyWebsite: input.companyWebsite ?? null,
    location: input.location,
    isRemote: input.isRemote,
    jobType: input.jobType,
    category: input.category,
    experienceLevel: input.experienceLevel,
    salaryMin: input.salaryMin ?? null,
    salaryMax: input.salaryMax ?? null,
    currency: input.currency,
    description: input.description,
    requirements: JSON.stringify(input.requirements),
    tags: JSON.stringify(input.tags),
    applyUrl: input.applyUrl,
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(jobs).values(newRow);

  return c.json({ job: mapJobRowToJob(newRow) }, 201);
});

// 5. PUT /api/jobs/:id (Required Auth + Owner)
const updateJobRoute = createRoute({
  method: 'put',
  path: '/{id}',
  tags: ['Jobs'],
  summary: 'Update an existing job listing (owner only)',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  request: {
    params: JobIdParamSchema,
    body: {
      required: true,
      content: { 'application/json': { schema: UpdateJobSchema } },
    },
  },
  responses: {
    200: {
      description: 'Job updated',
      content: { 'application/json': { schema: z.object({ job: JobSchema }) } },
    },
    400: {
      description: 'Validation failed',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    403: {
      description: 'Forbidden — not job owner',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    404: {
      description: 'Job not found',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

jobRoutes.openapi(updateJobRoute, async (c) => {
  const authUser = c.get('user');
  const { id } = c.req.valid('param');
  const input = c.req.valid('json');
  const db = createDb(c.env.DB);

  const existing = await db.select().from(jobs).where(eq(jobs.id, id)).get();
  if (!existing) {
    return c.json({ error: 'Job not found' }, 404);
  }
  if (existing.userId !== authUser.sub) {
    return c.json({ error: 'Forbidden: you do not own this job' }, 403);
  }

  const updatedAt = new Date().toISOString();
  const updatedValues = {
    title: input.title,
    companyName: input.companyName,
    companyLogo: input.companyLogo ?? null,
    companyWebsite: input.companyWebsite ?? null,
    location: input.location,
    isRemote: input.isRemote,
    jobType: input.jobType,
    category: input.category,
    experienceLevel: input.experienceLevel,
    salaryMin: input.salaryMin ?? null,
    salaryMax: input.salaryMax ?? null,
    currency: input.currency,
    description: input.description,
    requirements: JSON.stringify(input.requirements),
    tags: JSON.stringify(input.tags),
    applyUrl: input.applyUrl,
    updatedAt,
  };

  await db.update(jobs).set(updatedValues).where(eq(jobs.id, id));

  return c.json(
    {
      job: mapJobRowToJob({
        ...existing,
        ...updatedValues,
      }),
    },
    200
  );
});

// 6. DELETE /api/jobs/:id (Required Auth + Owner)
const deleteJobRoute = createRoute({
  method: 'delete',
  path: '/{id}',
  tags: ['Jobs'],
  summary: 'Delete a job listing (owner only)',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  request: {
    params: JobIdParamSchema,
  },
  responses: {
    200: {
      description: 'Job deleted',
      content: {
        'application/json': {
          schema: z.object({ success: z.literal(true), id: z.string() }),
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    403: {
      description: 'Forbidden — not job owner',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    404: {
      description: 'Job not found',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

jobRoutes.openapi(deleteJobRoute, async (c) => {
  const authUser = c.get('user');
  const { id } = c.req.valid('param');
  const db = createDb(c.env.DB);

  const existing = await db.select({ id: jobs.id, userId: jobs.userId }).from(jobs).where(eq(jobs.id, id)).get();
  if (!existing) {
    return c.json({ error: 'Job not found' }, 404);
  }
  if (existing.userId !== authUser.sub) {
    return c.json({ error: 'Forbidden: you do not own this job' }, 403);
  }

  await db.delete(jobs).where(eq(jobs.id, id));

  return c.json({ success: true as const, id }, 200);
});

export default jobRoutes;
