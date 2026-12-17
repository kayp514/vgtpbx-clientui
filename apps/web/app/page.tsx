import { redirect } from "next/navigation";
import { ADMIN_HOME } from "@/lib/navigation";

export default function RootPage() {
  redirect(ADMIN_HOME);
}
