"use client";

import { useAuth } from "@tern-secure/nextjs";
import { SIPProvider } from "@/app/(app)/providers/SipProvider";
import { CallSIPProvider } from "@/app/(app)/providers/CallSipProvider";
import { QueryProvider } from "@/app/(app)/providers/QueryProvider";
import { toUserData } from "@/app/(app)/user-data";
import { SocketProvider } from "@/ternsecure-realtime/providers/SocketProvider";
import { ChatProvider } from "@/ternsecure-realtime/providers/ChatProvider";
import { createSocketConfig } from "@/ternsecure-realtime/utils/socketSessionConfig";

const API_KEY = process.env.TERNSECURE_REALTIME_KEY;

/**
 * SIP, realtime and React Query providers for the calls and chat app only.
 * The admin group does not load them (VGT-91).
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;

  const socketConfig = createSocketConfig(user.uid, API_KEY ?? "fake_vgt_key", {
    storageType: "localStorage",
    storageKey: "app_socket_session",
  });

  return (
    <SIPProvider>
      <CallSIPProvider>
        <SocketProvider config={socketConfig}>
          <ChatProvider clientMetaData={toUserData(user)}>
            <QueryProvider>{children}</QueryProvider>
          </ChatProvider>
        </SocketProvider>
      </CallSIPProvider>
    </SIPProvider>
  );
}
