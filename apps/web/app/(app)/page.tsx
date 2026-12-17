"use client";

import { AppLayout } from "@/components/calls-chat/app-layout";
import { useUserData } from "@/app/(app)/providers/AppProviders";

export default function CallsChatPage() {
  return <AppLayout userData={useUserData()} />;
}
