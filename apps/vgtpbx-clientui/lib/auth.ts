import type { ApiHandlerOptions } from '@tern-secure/nextjs/admin';
import { SESSION_COOKIE_DOMAIN } from '@/lib/hosts';

// Same domain as apps/auth so a cookie this app sets or deletes matches the
// shared session cookie on the base domain (TAS-8, VGT-60).
const authHandlerOptions: ApiHandlerOptions = {
  cookies: {
    domain: SESSION_COOKIE_DOMAIN,
    httpOnly: true,
    sameSite: 'strict',
    //maxAge: 5 * 60, // five minutes
    maxAge: 12 * 60 * 60 * 24, // twelve days
  },
  revokeRefreshTokensOnSignOut: true,
  debug: process.env.NODE_ENV === 'development',
};

export { authHandlerOptions };
