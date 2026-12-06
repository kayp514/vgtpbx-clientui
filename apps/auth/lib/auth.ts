import type { ApiHandlerOptions } from '@tern-secure/nextjs/admin';
import { SESSION_COOKIE_DOMAIN } from '@/lib/hosts';

const authCookies: ApiHandlerOptions['cookies'] = {
  domain: SESSION_COOKIE_DOMAIN,
  httpOnly: true,
  sameSite: 'strict',
  //maxAge: 5 * 60, // five minutes
  maxAge: 12 * 60 * 60 * 24, // twelve days
};

const authHandlerOptions: ApiHandlerOptions = {
  cookies: authCookies,
  revokeRefreshTokensOnSignOut: true,
  debug: process.env.NODE_ENV === 'development',
};

export { authCookies, authHandlerOptions };
