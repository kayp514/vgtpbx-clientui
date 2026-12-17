'use client'

import { useState, useEffect, useCallback, useRef, type ReactNode } from "react"
import { generateKeyPair, setServerPublicKey, clearKeys } from "../../core/encryption"
import type { ConnectionState, RealtimeEventHandler, RealtimeSession } from "../../core/types"
import { RealtimeStatusCtx } from "./auth-context"

interface AuthState {
  connectionState: ConnectionState
  sessionId: string | null
  authError: string | null
  keyExchangeError: string | null
}

interface RealtimeAuthProviderProps {
  children: ReactNode
  /** Base path of the app's auth routes, for example `/api/ternsecure-realtime`. */
  authUrl: string
  onEventRef: React.RefObject<RealtimeEventHandler | undefined>
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json() as Promise<T>
}

class SessionError extends Error {
  constructor(readonly stage: 'auth' | 'keys', readonly cause: unknown) {
    super(`Realtime ${stage} failed`)
  }
}

/** Auth route, then key exchange. Resolves with the session ID. */
async function establishSession(authUrl: string, onAuthenticated: (sessionId: string) => void): Promise<string> {
  let session: RealtimeSession
  try {
    session = await postJson<RealtimeSession>(`${authUrl}/auth`, {})
    setServerPublicKey(session.serverPublicKey)
  } catch (error) {
    throw new SessionError('auth', error)
  }
  onAuthenticated(session.sessionId)

  try {
    const clientPublicKey = generateKeyPair()
    await postJson(`${authUrl}/keys`, { sessionId: session.sessionId, clientPublicKey })
    return session.sessionId
  } catch (error) {
    throw new SessionError('keys', error)
  }
}

/**
 * Gets a realtime session from the app's auth route (which holds the API key and
 * checks the signed-in user), then exchanges encryption keys. Nothing is stored
 * in browser storage.
 */
export function RealtimeAuthProvider({ children, authUrl, onEventRef }: RealtimeAuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    connectionState: 'authenticating',
    sessionId: null,
    authError: null,
    keyExchangeError: null,
  })
  const authInProgress = useRef(false)

  const runAuth = useCallback(() => {
    if (authInProgress.current) return Promise.resolve()
    authInProgress.current = true

    return establishSession(authUrl, (sessionId) => {
      setState(prev => ({ ...prev, sessionId, connectionState: 'exchanging_keys' }))
    }).then(
      (sessionId) => {
        setState(prev => ({ ...prev, sessionId, connectionState: 'ready_for_socket' }))
      },
      (error: SessionError) => {
        console.error('Realtime session failed:', error.cause)
        clearKeys()
        setState(prev => ({
          ...prev,
          connectionState: 'error',
          authError: error.stage === 'auth' ? 'Authentication failed' : null,
          keyExchangeError: error.stage === 'keys' ? 'Key exchange failed' : null,
        }))
        onEventRef.current?.({
          type: 'error',
          title: 'Authentication Failed',
          description: error.stage === 'auth' ? 'Failed to authenticate.' : 'Key exchange failed.',
        })
      }
    ).finally(() => {
      authInProgress.current = false
    })
  }, [authUrl, onEventRef])

  const reAuthenticate = useCallback(async () => {
    clearKeys()
    setState({ connectionState: 'authenticating', sessionId: null, authError: null, keyExchangeError: null })
    await runAuth()
  }, [runAuth])

  useEffect(() => {
    // The in-progress guard stays set across a Strict Mode remount, so only one
    // session is requested.
    void runAuth()
  }, [runAuth])

  return (
    <RealtimeStatusCtx.Provider value={{ ...state, reAuthenticate }}>
      {children}
    </RealtimeStatusCtx.Provider>
  )
}
