import type { ApiHandlerOptions } from '@tern-secure/nextjs/admin';
import { SESSION_COOKIE_DOMAIN } from '@/lib/hosts';

// The session cookie is set on the base domain (for example `.app.ternsecure.com`)
// so every org host receives it, not only the auth host (TAS-8, VGT-60).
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
