"use client";

import { createContext, useContext } from "react";
import type { UserData } from "@/app/(app)/type";
import { SIPProvider } from "@/app/(app)/providers/SipProvider";
import { CallSIPProvider } from "@/app/(app)/providers/CallSipProvider";
import { QueryProvider } from "@/app/(app)/providers/QueryProvider";
import { SocketProvider } from "@/ternsecure-realtime/providers/SocketProvider";
import { ChatProvider } from "@/ternsecure-realtime/providers/ChatProvider";
import { createSocketConfig } from "@/ternsecure-realtime/utils/socketSessionConfig";

const API_KEY = process.env.TERNSECURE_REALTIME_KEY;

const UserDataContext = createContext<UserData | null>(null);

/** The signed-in user, from the server session. Only inside app/(app). */
export function useUserData(): UserData {
  const userData = useContext(UserDataContext);
  if (!userData) throw new Error("useUserData must be used inside AppProviders");
  return userData;
}

/**
 * SIP, realtime and React Query providers for the calls and chat app only.
 * The admin group does not load them (VGT-91).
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
      <SIPProvider>
        <CallSIPProvider>
          <SocketProvider config={socketConfig}>
            <ChatProvider clientMetaData={userData}>
              <QueryProvider>{children}</QueryProvider>
            </ChatProvider>
          </SocketProvider>
        </CallSIPProvider>
      </SIPProvider>
    </UserDataContext.Provider>
  );
}
