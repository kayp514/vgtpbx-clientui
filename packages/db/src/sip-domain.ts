// SIP domain of an organization (pbx_domains.name), VGT-14.
//
// The SIP domain is `<label>.<SIP_DOMAIN_SUFFIX>`, for example
// `acme.app.ternsecure.com`. It is written once at signup and never recomputed.
// It does not follow NEXT_PUBLIC_ROOT_DOMAIN: the web host is built from
// pbx_domains.portalName, so `acme.app.localhost` in development and
// `acme.app.ternsecure.com` in production both reach the same row, and every
// environment writes the same SIP domain.
// Spike: https://lifesprintcare.atlassian.net/wiki/spaces/ICII/pages/18972712

export const DEFAULT_SIP_DOMAIN_SUFFIX = 'app.ternsecure.com'

/** Suffix for new SIP domains. Read from SIP_DOMAIN_SUFFIX, with a fixed default. */
export function sipDomainSuffix(): string {
    return (process.env.SIP_DOMAIN_SUFFIX || DEFAULT_SIP_DOMAIN_SUFFIX).trim().toLowerCase()
}

/** The SIP domain for a new organization label, for example `acme.app.ternsecure.com`. */
export function sipDomainFor(label: string): string {
    return `${label}.${sipDomainSuffix()}`
}
