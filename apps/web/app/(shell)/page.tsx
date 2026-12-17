"use client";

import { useSearchParams } from "next/navigation";
import { Header } from "@/components/calls-chat/header";
import { useShell } from "@/components/calls-chat/call-shell";
import { useUserData } from "@/app/(shell)/providers/AppProviders";
import { ChatLayout } from "@/app/(shell)/chat/chat-layout";
import { CallLayout } from "@/app/(shell)/calls/call-layout";
import { NotificationLayout } from "@/app/(shell)/notifications/notification-layout";
import { tabFromParam } from "@/components/calls-chat/shell-tabs";

export default function CallsChatPage() {
  const userData = useUserData();
  const { startCall } = useShell();
  const activeTab = tabFromParam(useSearchParams().get("tab"));

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background">
      <header className="z-10 h-16 shrink-0">
        <Header userData={userData} />
      </header>
      <main className="min-h-0 flex-1 overflow-hidden">
        {activeTab === "chat" && <ChatLayout />}
        {activeTab === "calls" && <CallLayout userData={userData} onCall={startCall} />}
        {activeTab === "notifications" && <NotificationLayout />}
      </main>
    </div>
  );
}
