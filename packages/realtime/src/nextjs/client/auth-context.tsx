'use client'

import { createContext, useContext } from "react"
import type { ConnectionState } from "../../core/types"

export interface RealtimeStatus {
  connectionState: ConnectionState
  sessionId: string | null
  authError: string | null
  keyExchangeError: string | null
  /** Drops the session and keys and runs auth and key exchange again. */
  reAuthenticate: () => Promise<void>
}

const initialStatus: RealtimeStatus = {
  connectionState: 'idle',
  sessionId: null,
  authError: null,
  keyExchangeError: null,
  reAuthenticate: async () => {},
}

export const RealtimeStatusCtx = createContext<RealtimeStatus>(initialStatus)
RealtimeStatusCtx.displayName = "RealtimeStatusContext"

/** Auth and key-exchange progress. Usable inside and outside the connected tree. */
export function useRealtimeStatus(): RealtimeStatus {
  return useContext(RealtimeStatusCtx)
}
