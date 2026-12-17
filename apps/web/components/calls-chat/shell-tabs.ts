import { CHAT_ENABLED } from "@/lib/flags";

export type ShellTab = "chat" | "calls" | "notifications";

/** The `/?tab=` value, or Calls when it is missing, unknown, or chat is off. */
export function tabFromParam(param: string | null): ShellTab {
  if (param === "notifications") return "notifications";
  if (param === "chat" && CHAT_ENABLED) return "chat";
  return "calls";
}
