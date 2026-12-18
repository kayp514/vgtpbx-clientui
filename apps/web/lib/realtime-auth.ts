import "server-only";
import { auth } from "@tern-secure/nextjs/server";
import { createRealtimeAuthHandlers } from "@tern-secure/realtime/nextjs/server";

/**
 * Realtime auth routes (VGT-118). The API key is read here on the server only;
 * the realtime client ID is the signed-in user's ID.
 */
export const realtimeAuth = createRealtimeAuthHandlers({
  serverUrl: process.env.NEXT_PUBLIC_SOCKET_URL,
  apiKey: process.env.TERNSECURE_REALTIME_KEY,
  getUserId: async () => (await auth()).userId,
});
