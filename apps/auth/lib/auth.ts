import type { ApiHandlerOptions } from '@tern-secure/nextjs/admin';

// TODO(TAS-8): set `domain: SESSION_COOKIE_DOMAIN` (from "@/lib/hosts") on the
// session cookie once the SDK supports it. Until then the cookie stays on the
// auth host and org hosts do not receive it.
const authHandlerOptions: ApiHandlerOptions = {
  cookies: {
    httpOnly: true,
    sameSite: 'strict',
    //maxAge: 5 * 60, // five minutes
    maxAge: 12 * 60 * 60 * 24, // twelve days
  },
  revokeRefreshTokensOnSignOut: true,
  debug: process.env.NODE_ENV === 'development',
};

export { authHandlerOptions };
