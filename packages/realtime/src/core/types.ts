export type UserStatus = 'online' | 'offline' | 'away' | 'busy' | 'dnd' | 'unknown'

export interface Presence {
  status: UserStatus
  customMessage?: string
}

export interface PresenceUpdate {
  clientId: string
  presence: {
    status: UserStatus
    customMessage?: string
    lastUpdated: string
    socketId: string
  }
}

export type ConnectionState =
  | 'idle'
  | 'authenticating'
  | 'exchanging_keys'
  | 'ready_for_socket'
  | 'error'

/** What the app's auth route returns (see `createRealtimeAuthHandlers`). */
export interface RealtimeSession {
  sessionId: string
  serverPublicKey: string
}

/**
 * Connection lifecycle events, for the app to show as it likes (toasts, banners).
 * The package renders no UI.
 */
export type RealtimeEvent =
  | { type: 'connected'; recovered: boolean }
  | { type: 'disconnected'; reason: string }
  | { type: 'reconnecting'; attempt: number }
  | { type: 'reconnected'; attempt: number }
  | { type: 'reconnect_failed'; attempts: number; retry: () => void }
  | { type: 'session_expired' }
  | { type: 'error'; title: string; description: string }

export type RealtimeEventHandler = (event: RealtimeEvent) => void
