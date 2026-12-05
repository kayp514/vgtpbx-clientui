// Organization labels and host parsing (VGT-14).
//
// An organization's web host is `<portalName>.<ROOT_DOMAIN>`, for example
// `acme.app.localhost` in development and `acme.app.ternsecure.com` in
// production. `portalName` holds only the label (`acme`). The host is never
// stored. `pbx_domains.name` is the SIP domain and is never read here.
// Spike: https://lifesprintcare.atlassian.net/wiki/spaces/ICII/pages/18972712
//
// No server-only imports: the proxy, server actions and client components all
// use this file.

import { ROOT_DOMAIN } from "@/lib/hosts";

/**
 * Labels no organization may take. This is the one shared list (VGT-14, VGT-27).
 * `pbx` is the label of the default domain created by the seed.
 */
export const RESERVED_LABELS: ReadonlySet<string> = new Set([
  "auth",
  "admin",
  "api",
  "www",
  "docs",
  "status",
  "sip",
  "app",
  "localhost",
  "mail",
  "smtp",
  "ftp",
  "ns1",
  "ns2",
  "portal",
  "dashboard",
  "onboarding",
  "support",
  "help",
  "billing",
  "static",
  "cdn",
  "assets",
  "dev",
  "staging",
  "test",
  "pbx",
  "switch",
  "freeswitch",
]);

/** Lowercase `a-z0-9` and `-`, 3 to 63 characters, no `-` at either end. */
const LABEL_PATTERN = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;

/** Why a label cannot be used for a new organization, or `null` if it can. */
export function labelProblem(label: string): string | null {
  if (!LABEL_PATTERN.test(label)) {
    return "Use 3 to 63 lowercase letters, digits or hyphens, not starting or ending with a hyphen.";
  }
  if (RESERVED_LABELS.has(label)) {
    return "This name is reserved. Please choose a different one.";
  }
  return null;
}

export type HostKind =
  /** `<label>.<root domain>`: look the label up as `pbx_domains.portalName`. */
  | { kind: "org"; label: string }
  /** The bare root domain. Never an organization. */
  | { kind: "root" }
  /** `auth.<root domain>`. Never an organization. */
  | { kind: "auth" }
  /** Anything else: not under the root domain, or more than one label in front of it. */
  | { kind: "unknown" };

/** Classifies a request `Host` header. Removes the port and lowercases first. */
export function classifyHost(hostHeader: string | null | undefined): HostKind {
  const host = (hostHeader ?? "").trim().toLowerCase().replace(/:\d+$/, "");
  const root = ROOT_DOMAIN.toLowerCase();

  if (host === root) return { kind: "root" };

  const suffix = `.${root}`;
  if (!host.endsWith(suffix)) return { kind: "unknown" };

  const label = host.slice(0, -suffix.length);
  if (!label || label.includes(".")) return { kind: "unknown" };
  if (label === "auth") return { kind: "auth" };

  return { kind: "org", label };
}

/**
 * Origin of an organization's web host, built from its label and ROOT_DOMAIN,
 * for example `https://acme.app.localhost:3000`. Pass the development port when
 * there is one (in the browser: `window.location.port`).
 */
export function orgOrigin(label: string, port?: string): string {
  return `https://${label}.${ROOT_DOMAIN}${port ? `:${port}` : ""}`;
}
