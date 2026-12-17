"use client";

import { useAuth } from "@tern-secure/nextjs";
import { AppLayout } from "@/components/calls-chat/app-layout";
import { toUserData } from "@/app/(app)/user-data";

export default function CallsChatPage() {
  const { user } = useAuth();
  if (!user) return null;

  return <AppLayout userData={toUserData(user)} />;
}
