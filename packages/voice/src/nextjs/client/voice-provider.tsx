'use client'

import type { ReactNode } from 'react'
import {
  RegistrationProvider,
  type CredentialsGetter,
  type VoiceError,
} from './registration-provider'
import { CallProvider } from './call-provider'

export interface VoiceProviderProps {
  children: ReactNode
  /** Returns the SIP server and credentials (WSS socket, host, port, user, password), or null. */
  getCredentials: CredentialsGetter
  /** Errors for the app to show; the package renders no UI. */
  onError?: (error: VoiceError) => void
  /** Initialize and register on mount. Default true. */
  autoConnect?: boolean
}

/** Softphone registration and calls. Replaces SIPProvider and CallSIPProvider from apps/web. */
export function VoiceProvider({ children, getCredentials, onError, autoConnect }: VoiceProviderProps) {
  return (
    <RegistrationProvider getCredentials={getCredentials} onError={onError} autoConnect={autoConnect}>
      <CallProvider onError={onError}>{children}</CallProvider>
    </RegistrationProvider>
  )
}
