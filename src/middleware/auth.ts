import { createMiddleware } from 'hono/factory';
import { verify } from 'hono/jwt';
import type { AppEnv, JwtPayload } from '../types';

export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    const payload = await verify(token, c.env.JWT_SECRET, 'HS256');
    if (typeof payload.sub !== 'string' || typeof payload.email !== 'string') {
      return c.json({ error: 'Invalid authentication token' }, 401);
    }

    const jwtPayload: JwtPayload = {
      sub: payload.sub,
      email: payload.email,
      exp: typeof payload.exp === 'number' ? payload.exp : 0,
      iat: typeof payload.iat === 'number' ? payload.iat : 0,
    };

    c.set('user', jwtPayload);
    await next();
  } catch {
    return c.json({ error: 'Invalid or expired authentication token' }, 401);
  }
});
