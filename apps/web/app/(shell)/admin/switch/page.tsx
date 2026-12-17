import { SwitchContent } from "@/components/switch-content";
import { getProvisioningStatus } from "@/app/actions";
import { redirect } from "next/navigation";

export default async function SwitchPage() {
  const provisioningStatus = await getProvisioningStatus();

  if (!provisioningStatus || provisioningStatus.status !== "provisioned") {
    redirect("/admin");
  }

  // TODO: Fetch initial switch status from ESL server
  // const initialStatus = await getSwitchStatus(provisioningStatus.homeSwitch);

  return <SwitchContent />;
}
