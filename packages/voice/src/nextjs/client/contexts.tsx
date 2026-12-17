'use client'

import { createContext, useContext } from 'react'
import type {
  CallState,
  CallType,
  Invitation,
  SIPResponse,
  SIPStatus,
  TransportStatus,
} from '../../core/types'

export type NetworkStatus = 'online' | 'offline'

/** Registration and connection state, from `useVoice()`. */
export interface VoiceState {
  sipStatus: SIPStatus
  transportStatus: TransportStatus
  networkStatus: NetworkStatus
  isInitialized: boolean
  isRegistered: boolean
  reconnectionAttempt: number
  initializeSIP: () => Promise<void>
  register: () => Promise<void>
  unregister: () => Promise<void>
}

export const VoiceContext = createContext<VoiceState>({
  sipStatus: 'uninitialized',
  transportStatus: 'disconnected',
  networkStatus: 'online',
  isInitialized: false,
  isRegistered: false,
  reconnectionAttempt: 0,
  initializeSIP: async () => {},
  register: async () => {},
  unregister: async () => {},
})
VoiceContext.displayName = 'VoiceContext'

/** Registration and connection state of the softphone. */
export function useVoice(): VoiceState {
  return useContext(VoiceContext)
}

/** The current call and the actions on it, from `useCall()`. */
export interface CallControls {
  isCallActive: boolean
  activeNumber: string
  callType: CallType
  callState: CallState
  makeCall: (phoneNumber: string) => Promise<void>
  answer: () => void
  reject: () => void
  hangUp: () => Promise<void>
  setIsCallActive: (isCallActive: boolean) => void
  mute: () => SIPResponse
  unmute: () => SIPResponse
  hold: () => Promise<SIPResponse>
  resume: () => Promise<SIPResponse>
  transfer: (targetUri: string) => Promise<SIPResponse>
  sendDTMF: (tone: string) => SIPResponse
  /** Internal: called by the incoming-call listener. */
  handleIncomingCall: (invitation: Invitation) => void
}

export const CallContext = createContext<CallControls | null>(null)
CallContext.displayName = 'CallContext'

/** The current call and its controls. Must be used inside `VoiceProvider`. */
export function useCall(): CallControls {
  const context = useContext(CallContext)
  if (!context) {
    throw new Error('useCall must be used within a VoiceProvider')
  }
  return context
}
