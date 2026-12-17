"use client";

import { Header } from "@/components/calls-chat/header";
import { useShell } from "@/components/calls-chat/call-shell";
import { useUserData } from "@/app/(shell)/providers/AppProviders";
import { ChatLayout } from "@/app/(shell)/chat/chat-layout";
import { CallLayout } from "@/app/(shell)/calls/call-layout";
import { NotificationLayout } from "@/app/(shell)/notifications/notification-layout";
import { CHAT_ENABLED } from "@/lib/flags";

export default function CallsChatPage() {
  const userData = useUserData();
  const { activeTab, startCall } = useShell();

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background">
      <header className="z-10 h-16 shrink-0">
        <Header userData={userData} />
      </header>
      <main className="min-h-0 flex-1 overflow-hidden">
        {CHAT_ENABLED && activeTab === "chat" && <ChatLayout />}
        {activeTab === "calls" && <CallLayout userData={userData} onCall={startCall} />}
        {activeTab === "notifications" && <NotificationLayout />}
      </main>
    </div>
  );
}
