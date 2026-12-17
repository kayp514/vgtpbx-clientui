"use client";

import { createContext, useContext } from "react";
import type { UserData } from "@/app/(shell)/type";
import { toast } from "sonner";
import { VoiceProvider, type VoiceError } from "@tern-secure/voice/nextjs";
import { readSavedSipConfig } from "@/lib/calls-chat/sip-credentials";
import { QueryProvider } from "@/app/(shell)/providers/QueryProvider";
import { SocketProvider } from "@/ternsecure-realtime/providers/SocketProvider";
import { ChatProvider } from "@/ternsecure-realtime/providers/ChatProvider";
import { createSocketConfig } from "@/ternsecure-realtime/utils/socketSessionConfig";

const API_KEY = process.env.TERNSECURE_REALTIME_KEY;

function showVoiceError({ title, description }: VoiceError) {
  toast.error(title, { description });
}

const UserDataContext = createContext<UserData | null>(null);

/** The signed-in user, from the server session. Only inside app/(shell). */
export function useUserData(): UserData {
  const userData = useContext(UserDataContext);
  if (!userData) throw new Error("useUserData must be used inside AppProviders");
  return userData;
}

/**
 * SIP, realtime and React Query providers, shared by the calls app and /admin
 * so a call survives moving between them (VGT-114).
 */
export function AppProviders({
  userData,
  children,
}: {
  userData: UserData;
  children: React.ReactNode;
}) {
  const socketConfig = createSocketConfig(userData.uid, API_KEY ?? "fake_vgt_key", {
    storageType: "localStorage",
    storageKey: "app_socket_session",
  });

  return (
    <UserDataContext.Provider value={userData}>
      <VoiceProvider getCredentials={readSavedSipConfig} onError={showVoiceError}>
          <SocketProvider config={socketConfig}>
            <ChatProvider clientMetaData={userData}>
              <QueryProvider>{children}</QueryProvider>
            </ChatProvider>
          </SocketProvider>
      </VoiceProvider>
    </UserDataContext.Provider>
  );
}
