import { toast } from "sonner";
import type { RealtimeEvent } from "@tern-secure/realtime/nextjs";

/** Shows realtime connection events as toasts, as the old SocketProvider did. */
export function showRealtimeEvent(event: RealtimeEvent) {
  switch (event.type) {
    case "connected":
      if (event.recovered) {
        toast.success("Connection Recovered", {
          description: "Connection restored with all missed events synchronized.",
          duration: 3000,
        });
      } else {
        toast.success("Connected", {
          description: "Socket connection established successfully.",
          duration: 3000,
        });
      }
      break;
    case "reconnecting":
      if (event.attempt === 1 || event.attempt % 3 === 0) {
        toast.info("Reconnecting...", {
          description: `Attempt ${event.attempt} to restore connection.`,
          duration: 3000,
        });
      }
      break;
    case "reconnected":
      if (event.attempt > 1) {
        toast.success("Reconnected", {
          description: `Connection restored after ${event.attempt} attempts.`,
          duration: 3000,
        });
      }
      break;
    case "reconnect_failed":
      toast.error("Connection Lost", {
        description: "Unable to connect. Check your connection or try refreshing.",
        duration: Infinity,
        action: { label: "Retry", onClick: event.retry },
      });
      break;
    case "disconnected":
      if (event.reason !== "io client disconnect") {
        toast.warning("Disconnected", {
          description: "Connection lost. Attempting to reconnect...",
          duration: 3000,
        });
      }
      break;
    case "session_expired":
      toast.error("Session Expired", {
        description: "Reconnecting with new session...",
        duration: 5000,
      });
      break;
    case "error":
      toast.error(event.title, { description: event.description, duration: 5000 });
      break;
  }
}
