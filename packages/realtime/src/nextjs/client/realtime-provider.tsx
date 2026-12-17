'use client'

import { useEffect, useRef, type ReactNode } from "react"
import type { RealtimeEventHandler } from "../../core/types"
import { RealtimeAuthProvider } from "./auth-provider"
import { RealtimeConnectionProvider } from "./connection-provider"
import { useRealtimeStatus } from "./auth-context"

export interface RealtimeProviderProps {
  children: ReactNode
  /** The realtime server's socket URL, for example `wss://realtime.example.com`. */
  url: string
  /** The signed-in user's ID. The server takes the real ID from the session in the auth route. */
  clientId: string
  /** Base path of the routes made with `createRealtimeAuthHandlers`. */
  authUrl?: string
  /** Rendered instead of `children` until the session and keys are ready. */
  fallback?: ReactNode
  /** Connection lifecycle and errors, for the app to display. */
  onEvent?: RealtimeEventHandler
}

function ConnectionGate({
  children,
  url,
  clientId,
  fallback,
  onEventRef,
}: Omit<RealtimeProviderProps, 'authUrl' | 'onEvent'> & {
  onEventRef: React.RefObject<RealtimeEventHandler | undefined>
}) {
  const { connectionState, sessionId } = useRealtimeStatus()

  if (connectionState !== "ready_for_socket" || !sessionId) {
    return <>{fallback ?? null}</>
  }

  return (
    <RealtimeConnectionProvider
      key={sessionId}
      url={url}
      clientId={clientId}
      sessionId={sessionId}
      onEventRef={onEventRef}
    >
      {children}
    </RealtimeConnectionProvider>
  )
}

/**
 * Authenticates through the app's auth routes, exchanges encryption keys and
 * holds one socket connection to the realtime server. Replaces the former
 * SocketProvider, SocketAuthProvider and SocketWebSktProvider.
 */
export function RealtimeProvider({
  children,
  url,
  clientId,
  authUrl = '/api/ternsecure-realtime',
  fallback,
  onEvent,
}: RealtimeProviderProps) {
  const onEventRef = useRef(onEvent)
  useEffect(() => {
    onEventRef.current = onEvent
  }, [onEvent])

  return (
    <RealtimeAuthProvider authUrl={authUrl} onEventRef={onEventRef}>
      <ConnectionGate url={url} clientId={clientId} fallback={fallback} onEventRef={onEventRef}>
        {children}
      </ConnectionGate>
    </RealtimeAuthProvider>
  )
}
