import { createRoute, z } from '@hono/zod-openapi';
import { eq } from 'drizzle-orm';
import { sign } from 'hono/jwt';
import { createDb } from '../db';
import { users } from '../db/schema';
import { mapUserRowToAuthUser } from '../lib/mapper';
import { createOpenAPIApp } from '../lib/openapi';
import { hashPassword, verifyPassword } from '../lib/password';
import { requireAuth } from '../middleware/auth';
import { LoginSchema, RegisterSchema } from '../validators/auth';
import { ApiErrorSchema, AuthUserSchema } from '../validators/common';

const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const authRoutes = createOpenAPIApp();

const AuthResponseSchema = z.object({
  user: AuthUserSchema,
  token: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
});

async function signAuthToken(userId: string, email: string, secret: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return sign(
    {
      sub: userId,
      email,
      iat: now,
      exp: now + TOKEN_MAX_AGE_SECONDS,
    },
    secret,
    'HS256'
  );
}

const registerRoute = createRoute({
  method: 'post',
  path: '/register',
  tags: ['Auth'],
  summary: 'Register a new user and receive a JWT bearer token',
  request: {
    body: {
      required: true,
      content: { 'application/json': { schema: RegisterSchema } },
    },
  },
  responses: {
    201: {
      description: 'User registered',
      content: { 'application/json': { schema: AuthResponseSchema } },
    },
    400: {
      description: 'Validation failed',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    409: {
      description: 'Email already registered',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

authRoutes.openapi(registerRoute, async (c) => {
  const { name, email, password } = c.req.valid('json');
  const db = createDb(c.env.DB);

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).get();
  if (existing) {
    return c.json({ error: 'Email already registered' }, 409);
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);

  await db.insert(users).values({
    id,
    name,
    email,
    passwordHash,
    createdAt: now,
  });

  const token = await signAuthToken(id, email, c.env.JWT_SECRET);

  return c.json(
    {
      user: { id, name, email, createdAt: now },
      token,
    },
    201
  );
});

const loginRoute = createRoute({
  method: 'post',
  path: '/login',
  tags: ['Auth'],
  summary: 'Login with email and password to receive a JWT bearer token',
  request: {
    body: {
      required: true,
      content: { 'application/json': { schema: LoginSchema } },
    },
  },
  responses: {
    200: {
      description: 'Authenticated',
      content: { 'application/json': { schema: AuthResponseSchema } },
    },
    400: {
      description: 'Validation failed',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    401: {
      description: 'Invalid credentials',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

authRoutes.openapi(loginRoute, async (c) => {
  const { email, password } = c.req.valid('json');
  const db = createDb(c.env.DB);

  const user = await db.select().from(users).where(eq(users.email, email)).get();
  if (!user) {
    return c.json({ error: 'Invalid email or password' }, 401);
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return c.json({ error: 'Invalid email or password' }, 401);
  }

  const token = await signAuthToken(user.id, user.email, c.env.JWT_SECRET);

  return c.json({ user: mapUserRowToAuthUser(user), token }, 200);
});

const logoutRoute = createRoute({
  method: 'post',
  path: '/logout',
  tags: ['Auth'],
  summary: 'Stateless logout endpoint',
  responses: {
    200: {
      description: 'Logged out',
      content: { 'application/json': { schema: z.object({ success: z.literal(true) }) } },
    },
  },
});

authRoutes.openapi(logoutRoute, (c) => {
  return c.json({ success: true as const }, 200);
});

const meRoute = createRoute({
  method: 'get',
  path: '/me',
  tags: ['Auth'],
  summary: 'Get currently authenticated user',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  responses: {
    200: {
      description: 'Current user profile',
      content: { 'application/json': { schema: z.object({ user: AuthUserSchema }) } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

authRoutes.openapi(meRoute, async (c) => {
  const jwtUser = c.get('user');
  const db = createDb(c.env.DB);

  const user = await db.select().from(users).where(eq(users.id, jwtUser.sub)).get();
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  return c.json({ user: mapUserRowToAuthUser(user) }, 200);
});

export default authRoutes;
