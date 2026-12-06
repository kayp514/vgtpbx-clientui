import { NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import { ternSecureProxy, createRouteMatcher } from '@tern-secure/nextjs/server';
import { authCookies } from '@/lib/auth';
import { classifyHost } from '@/lib/org-label';
import { ORG_HEADER, encodeOrg } from '@/lib/org-header';
import { findOrgByPortalName } from '@/lib/db/org';

const publicPaths = createRouteMatcher([
    "/sign-in",
    "/sign-up",
    "/unauthorized",
    "/api/auth/(.*)",
    "/__/auth/(.*)",
    "/__/firebase/(.*)",
]);

// Skips only the host → organization lookup, not auth.protect. Machines
// (FreeSWITCH, Cloud Run) call these on an IP or internal host, which is not
// <label>.<root domain>. The FreeSWITCH routes find the organization by the SIP
// domain (pbx_domains.name) themselves.
const skipOrgResolution = createRouteMatcher([
    "/api/v1/xmlhandler(.*)",
    "/api/v1/httpapihandler(.*)",
    "/api/v1/domains/(.*)",
]);

export const config = {
    matcher: [
        "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
        "/(api|trpc)(.*)",
    ],
};

export default ternSecureProxy(async (auth, request) => {
    // Never pass on an organization header sent by the client.
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete(ORG_HEADER);

    // Resolve the organization from the host (VGT-14): `<portalName>.<ROOT_DOMAIN>`.
    // The bare root domain and the auth host are never an organization.
    if (!skipOrgResolution(request)) {
        const host = classifyHost(request.headers.get('host'));
        if (host.kind === 'unknown') {
            notFound();
        }
        if (host.kind === 'org') {
            const org = await findOrgByPortalName(host.label);
            if (!org || org.disabled) {
                notFound();
            }
            requestHeaders.set(ORG_HEADER, encodeOrg(org));
        }
        // The bare root domain has no organization pages: `/` goes to onboarding
        // (VGT-19). The organization pages there show the not-found page.
        if (host.kind === 'root' && request.nextUrl.pathname === '/') {
            const url = request.nextUrl.clone();
            url.pathname = '/onboarding';
            return NextResponse.redirect(url);
        }
    }

    if (!publicPaths(request)) {
        await auth.protect((require) => {
            return require({ admin: true });
        });
    }

    return NextResponse.next({ request: { headers: requestHeaders } });
}, {
    session: { maxAge: '90 minutes' },
    cookies: authCookies,
});
