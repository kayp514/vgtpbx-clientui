# Auth app (`auth`)

The one sign-in for every organization. Customers' apps send signed-out users here, and this app sends them back after sign-in.

Install, Turborepo and repo conventions are in the [root README](../../README.md).

## What it serves

`auth.app.ternsecure.com`:

| Path | Purpose |
| --- | --- |
| `/sign-in`, `/sign-up` | TernSecure `<SignIn>` and `<SignUp>` |
| `/api/auth/*` | Creates and refreshes the server session cookie, and handles sign-out (clears the cookie, revokes refresh tokens) |
| `/__/auth/*`, `/__/firebase/*` | Rewritten to the Firebase auth domain (see `next.config.ts`) |

The session cookie is set on `.app.ternsecure.com` (`.app.localhost` in development), so every org host receives it ([TAS-8](https://lifesprintcare.atlassian.net/browse/TAS-8), VGT-60). `lib/auth.ts` holds one `authCookies` object, used by the API handler and by `proxy.ts`, so a token refresh keeps the same domain ([TAS-13](https://lifesprintcare.atlassian.net/browse/TAS-13), VGT-64). The customer app uses the same settings.

## No database

This app has no database access and must not depend on `@vgtpbx/db`. Every PBX check (does the org exist, is the user a member or guest) runs in the customer app. `next.config.ts` still lists `@vgtpbx/db` in `transpilePackages`, left over from the scaffold; it is not a dependency and can be removed.

## Inputs

The customer app's proxy sends users to `/sign-in` with two query parameters:

| Parameter | Meaning | Rule |
| --- | --- | --- |
| `redirect_url` | The full URL to return to after sign-in | Only `https://*.app.ternsecure.com` may be accepted. Anything else is ignored. |
| `org_id` | The Firebase tenant ID of the org, chosen by the customer app | A hint only: it picks which tenant to sign in against. The customer proxy always re-checks the cookie's tenant, so a tampered `org_id` gains nothing. |

Neither rule is in place yet:

- With `allowedRedirectOrigins` unset, the SDK allows every origin ([TAS-6](https://lifesprintcare.atlassian.net/browse/TAS-6)).
- `org_id` is not read yet; the tenant is not chosen per request ([TAS-9](https://lifesprintcare.atlassian.net/browse/TAS-9)).

## TernSecure SDK notes

- `<SignIn>` and `<SignUp>` need `routing="path"` and `path="/sign-in"` (or `/sign-up`). With the default hash router they ignore `?redirect_url` ([VGT-52](https://lifesprintcare.atlassian.net/browse/VGT-52), [TAS-11](https://lifesprintcare.atlassian.net/browse/TAS-11)). `/sign-in` already uses path routing; `/sign-up` does not yet.
- Open SDK gaps that block the full flow:
  - [TAS-6](https://lifesprintcare.atlassian.net/browse/TAS-6): cross-origin redirect allow-list.
  - [TAS-9](https://lifesprintcare.atlassian.net/browse/TAS-9): per-request tenant.

## Run

From the repo root:

```bash
pnpm --filter auth dev   # https://auth.app.localhost:5001
```

## Environment

Copy `.env.example` to `.env` in this folder and fill it in. Never commit `.env`.

| Group | Variables | Used for |
| --- | --- | --- |
| Firebase Admin | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Creating session cookies in `/api/auth` |
| Firebase client | `NEXT_PUBLIC_FIREBASE_*` | Firebase web config for the sign-in UI. Must be the same Firebase project as the customer app. |
| Sign-in URLs | `NEXT_PUBLIC_SIGN_IN_URL=/sign-in`, `NEXT_PUBLIC_SIGN_UP_URL=/sign-up` | This app's own pages |
| Redirect overrides | `NEXT_PUBLIC_SIGN_IN_FORCE_REDIRECT_URL`, `NEXT_PUBLIC_SIGN_UP_FORCE_REDIRECT_URL` | Leave empty. A value overrides `redirect_url`. |
| Root domain | `NEXT_PUBLIC_ROOT_DOMAIN`, `NEXT_PUBLIC_AUTH_PORT` | Base domain (`app.ternsecure.com`, or `app.localhost` in dev) and this app's dev port. `lib/hosts.ts` builds the `apiUrl` and the session cookie domain (`SESSION_COOKIE_DOMAIN`) from them. |

No `DATABASE_URL`: this app must not have one.
