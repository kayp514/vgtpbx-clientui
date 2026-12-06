"use server";

import prisma from "@vgtpbx/db";
import { sipDomainFor } from "@vgtpbx/db/sip-domain";
import { labelProblem } from "@/lib/org-label";
import { getCurrentOrg } from "@/lib/org";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { orgOrigin } from "@/lib/hosts";

import {
  createNextSessionCookie,
  clearNextSessionCookie,
  clearSessionCookieServer,
  createSessionCookieServer,
  setNextServerSession,
} from "@tern-secure/nextjs/admin";
import { publishSwitchProvisioning } from "@/utils/RestPubSub";
import type { PbxDomain, SwitchStatus } from "@/lib/provisioning";

export async function addExtension(formData: FormData) {
  const extension = formData.get("extension") as string;
  const password = formData.get("password") as string;
  const user_context = formData.get("user_context") as string;

  // The organization comes from the host (VGT-14), never from the form.
  const org = await getCurrentOrg();
  if (!org) {
    return { success: false, error: "Organization not found" };
  }
  const domain_uuid = org.id;

  try {
    const newExtension = await prisma.pbx_extensions.create({
      data: {
        id: crypto.randomUUID(),
        extension,
        password,
        domain_uuid,
        user_context,
        created: new Date(),
        updated: new Date(),
        updated_by: "system",
        disabled: false,
        directory_visible: "true",
        directory_exten_visible: "true",
        call_screen_enabled: "false",
        do_not_disturb: "false",
        forward_all_enabled: "false",
        forward_busy_enabled: "false",
        forward_no_answer_enabled: "false",
        forward_user_not_registered_enabled: "false",
        follow_me_enabled: "false",
        force_ping: "false",
      },
    });

    revalidatePath("/accounts/extensions");
    return { success: true, data: newExtension };
  } catch (error) {
    console.error("Error adding extension:", error);
    return { success: false, error: "Failed to add extension" };
  }
}

interface OnboardingInput {
  uid: string;
  email: string;
  tenantId: string;
  companyName: string;
  domain: string;
}

interface OnboardingResult {
  success: boolean;
  /** Web label of the new organization. */
  portalName?: string;
  /** Where to send the user: the new organization's host, built on the server. */
  redirectUrl?: string;
  error?: {
    message: string;
    code?: number;
  };
  data?: {
    tenant: {
      id: string;
      name: string;
    };
    domain: {
      id: string;
      name: string;
    };
  };
}

export async function completeOnboarding(
  input: OnboardingInput,
): Promise<OnboardingResult> {
  // The label is the web host label (portalName) and the start of the SIP
  // domain (name). See lib/org-label.ts and @vgtpbx/db/sip-domain (VGT-14).
  const label = input.domain.trim().toLowerCase();
  const problem = labelProblem(label);
  if (problem) {
    return { success: false, error: { message: problem, code: 400 } };
  }
  const sipDomain = sipDomainFor(label);

  try {
    const existingDomain = await prisma.pbx_domains.findFirst({
      where: {
        OR: [{ name: sipDomain }, { portalName: label }],
      },
    });

    if (existingDomain) {
      return {
        success: false,
        error: {
          message:
            "This domain is already taken. Please choose a different one.",
          code: 409,
        },
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      const pbxDomain = await tx.pbx_domains.create({
        data: {
          id: crypto.randomUUID(),
          name: sipDomain,
          portalName: label,
          disabled: false,
          updatedBy: "system",
          description: `PBX domain for ${input.companyName}`,
          // TODO(VGT-27): create the Firebase tenant for this organization
          // first and store its ID here. Delete the tenant if this write fails.
          firebaseTenantId: input.tenantId,
        },
      });

      const trialEndsAt = new Date();
      trialEndsAt.setDate(trialEndsAt.getDate() + 14);

      await tx.subscription.create({
        data: {
          domainId: pbxDomain.id,
          // Reference only. Nothing routes on it (VGT-19).
          slug: label,
          displayName: input.companyName,
          plan: "basic",
          maxUsers: 5,
          maxExtensions: 10,
          billingEmail: input.email,
          billingCycle: "monthly",
          status: "trialing",
          trialEndsAt,
        },
      });

      await tx.pbx_users.create({
        data: {
          user_uuid: crypto.randomUUID(),
          username: input.email.split("@")[0],
          email: input.email,
          status: "active",
          updatedBy: "system",
          domainId: pbxDomain.id,
          firebaseUid: input.uid,
          homeTenantId: input.tenantId,
          userType: "member",
          // TODO(VGT-27): the first user of a domain gets the admin role.
        },
      });

      return { pbxDomain };
    });

    try {
      await publishSwitchProvisioning({
        domainId: result.pbxDomain.id,
        slug: label,
        tenantId: input.tenantId,
      });
      console.log(
        "Switch provisioning message published for domain:",
        result.pbxDomain.id,
      );
    } catch (pubsubError) {
      // Log but don't fail onboarding if Pub/Sub publish fails
      // The provisioning can be retried manually or via a background job
      console.error(
        "Failed to publish switch provisioning message:",
        pubsubError,
      );
    }

    // Built here from the validated label, so the browser never builds a
    // redirect URL from its own input. Keeps the development port if any.
    const port = (await headers()).get("host")?.match(/:(\d+)$/)?.[1];

    return {
      success: true,
      portalName: label,
      redirectUrl: `${orgOrigin(label, port)}/`,
      data: {
        tenant: {
          id: input.tenantId,
          name: input.companyName,
        },
        domain: {
          id: result.pbxDomain.id,
          name: result.pbxDomain.name,
        },
      },
    };
  } catch (error) {
    console.error("Onboarding error:", error);

    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return {
        success: false,
        error: {
          message: "This domain or username is already taken.",
          code: 409,
        },
      };
    }

    return {
      success: false,
      error: {
        message: "Failed to complete onboarding. Please try again.",
        code: 500,
      },
    };
  }
}

/**
 * Provisioning status of the organization resolved from the host (VGT-14).
 */
export async function getProvisioningStatus(): Promise<PbxDomain | null> {
  try {
    const org = await getCurrentOrg();
    if (!org) {
      return null;
    }

    const domain = await prisma.pbx_domains.findUnique({
      where: { id: org.id },
      select: {
        id: true,
        name: true,
        homeSwitch: true,
        switchStatus: true,
        ipAddress: true,
      },
    });

    if (!domain) {
      return null;
    }

    return {
      id: domain.id,
      domainName: domain.name,
      status: domain.switchStatus as SwitchStatus,
      homeSwitch: domain.homeSwitch,
      ipAddress: domain.ipAddress,
    };
  } catch (error) {
    console.error("Error getting provisioning status:", error);
    return null;
  }
}

/**
 * Trigger provisioning (or re-provisioning) for the organization resolved from
 * the host (VGT-14). Used when status is failed or for manual retry.
 */
export async function triggerProvisioning(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const org = await getCurrentOrg();
    if (!org) {
      return { success: false, error: "Domain not found" };
    }

    // Update status to pending
    await prisma.pbx_domains.update({
      where: { id: org.id },
      data: { switchStatus: "pending" },
    });

    // Publish provisioning message. `slug` carries the web label for the
    // provisioning service; it is not used for routing.
    await publishSwitchProvisioning({
      domainId: org.id,
      slug: org.portalName,
      tenantId: "", // tenantId will be resolved by Cloud Run if needed
    });

    return { success: true };
  } catch (error) {
    console.error("Error triggering provisioning:", error);
    return { success: false, error: "Failed to trigger provisioning" };
  }
}

export {
  clearNextSessionCookie,
  clearSessionCookieServer,
  createSessionCookieServer,
  setNextServerSession,
  createNextSessionCookie,
};
