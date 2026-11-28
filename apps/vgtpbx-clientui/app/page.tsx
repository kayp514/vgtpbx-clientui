import { redirect } from "next/navigation";
import { auth } from "@tern-secure/nextjs/server";
import { getUserSlug } from "@/app/actions";

// TODO(VGT-19): replace with host-based org once VGT-14/VGT-19 land
export default async function Home() {
  // Signed-out users never reach this page: the proxy sends them to the auth app.
  const { userId } = await auth();
  const slug = userId ? await getUserSlug(userId) : null;

  redirect(slug ? `/${slug}` : "/onboarding");
}
