import type { SIPConfig } from "@tern-secure/voice/nextjs";

// Was CONFIG.ourDomain in dev-vogat-v1; used to repair `.invalid` contact URIs.
const SIP_DOMAIN = "sips.lifesprintcare.ca";

/**
 * SIP settings saved by the manual settings dialog (components/calls-chat/settings-dialog.tsx).
 * Replaced by credentials from the user's extension in VGT-104.
 */
export function readSavedSipConfig(): SIPConfig | null {
  const username = localStorage.getItem("sipUsername");
  const password = localStorage.getItem("sipPassword");
  const securityInfo = JSON.parse(localStorage.getItem("sipSecurityInfo") || "{}");

  if (!username || !password || !securityInfo.server || !securityInfo.port || !securityInfo.protocol || !securityInfo.socket) {
    return null;
  }

  return {
    username: username.split("@")[0],
    password,
    server: securityInfo.server,
    port: parseInt(securityInfo.port, 10),
    protocol: securityInfo.protocol as "udp" | "tcp" | "tls",
    socket: securityInfo.socket,
    domain: SIP_DOMAIN,
  };
}
