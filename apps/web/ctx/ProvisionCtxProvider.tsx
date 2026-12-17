"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { PbxDomain } from "@/lib/provisioning";
import { getProvisioningStatus } from "@/app/actions";

interface ProvisioningContextType {
  pbxDomain: PbxDomain | null;
  isChecking: boolean;
  refreshStatus: () => Promise<void>;
}

export const ProvisioningCtx = createContext<
  ProvisioningContextType | undefined
>(undefined);

function ProvisioningProvider({ children }: { children: React.ReactNode }) {
  const [pbxDomain, setPbxDomain] = useState<PbxDomain | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  // The organization comes from the host (VGT-14): the server action reads it
  // from the request, so nothing is passed from here.
  const refreshStatus = useCallback(async () => {
    setIsChecking(true);
    try {
      const status = await getProvisioningStatus();
      setPbxDomain(status);
    } catch (error) {
      console.error("Failed to refresh provisioning status:", error);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const value: ProvisioningContextType = {
    pbxDomain,
    isChecking,
    refreshStatus,
  };

  return (
    <ProvisioningCtx.Provider value={value}>
      {children}
    </ProvisioningCtx.Provider>
  );
}

function useProvisioning() {
  const ctx = useContext(ProvisioningCtx);
  if (ctx === undefined) {
    throw new Error(
      "useProvisioning must be used within a ProvisioningProvider"
    );
  }
  return ctx;
}

export { ProvisioningProvider, useProvisioning };
