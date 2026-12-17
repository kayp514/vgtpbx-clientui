import { NextResponse } from "next/server";
import { auth } from "@tern-secure/nextjs/server";
import { toShellUser } from "@/lib/shell";

/**
 * GET /api/user/me: the signed-in user from the verified Firebase session.
 * dev-vogat-v1 read its own `users` table; this app has none (VGT-91).
 */
export async function GET() {
  const { userId, sessionClaims } = await auth();

  if (!userId || !sessionClaims) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Not authenticated" } },
      { status: 401 },
    );
  }

  const { name, email, picture } = toShellUser(sessionClaims);
  return NextResponse.json({
    success: true,
    user: { uid: userId, name, email, avatar: picture },
  });
}
