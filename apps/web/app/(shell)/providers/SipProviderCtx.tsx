// src/app/SIPContext.tsx
'use client'

import { createContext, useContext } from 'react'


export type SIPStatus = 'uninitialized' | 'initializing' | 'initialized' | 'registering' | 'registered' | 'unregistering' | 'disconnected' | 'error'
export type TransportStatus = 'disconnected' | 'connecting' | 'connected' | 'error'
export type NetworkStatus = 'online' | 'offline'

interface SIPContextState {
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

export const SipProviderCtx = createContext<SIPContextState>({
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

SipProviderCtx.displayName = 'SipProviderCtx'


export function useSIP() {
  const context = useContext(SipProviderCtx)
  if (!context) {
    throw new Error('useSIP must be used within a SIPProvider')
  }
  return context
}

{/* 

    // src/app/SIPContext.tsx
'use client'

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react'
import { initializeSIP, 
    isUserAgentRegistered, 
    registerUserAgent, 
    unregisterUserAgent, 
    getRegistrationState, 
    handleRegistrationStateChange, 
    RegistrationState,
 } from '@/lib/calls-chat/call'
import { toast } from 'sonner'

type SIPStatus = 'uninitialized' | 'initializing' | 'initialized' | 'registering' | 'registered' | 'unregistering' | 'error'

interface SIPContextType {
  sipStatus: SIPStatus
  isInitialized: boolean
  isRegistered: boolean
  initializeSIP: () => Promise<void>
  register: () => Promise<void>
  unregister: () => Promise<void>
}

const SIPContext = createContext<SIPContextType | undefined>(undefined)

export function SIPProvider({ children }: { children: ReactNode }) {
  const [sipStatus, setSipStatus] = useState<SIPStatus>('uninitialized')
  const [isInitialized, setIsInitialized] = useState(false)
  const [isRegistered, setIsRegistered] = useState(false)

  const updateRegistrationState = useCallback((state: RegistrationState) => {
    switch (state) {
      case 'Initial':
        setSipStatus('initialized')
        setIsRegistered(false)
        break
      case 'Registered':
        setSipStatus('registered')
        setIsRegistered(true)
        break
      case 'Unregistered':
        setSipStatus('initialized')
        setIsRegistered(false)
        break
      case 'Terminated':
        setSipStatus('error')
        setIsRegistered(false)
        break
      default:
        break
    }
  }, [])

  useEffect(() => {
    handleRegistrationStateChange(updateRegistrationState)
  }, [updateRegistrationState])

  const initializeSIPContext = useCallback(async () => {
    setSipStatus('initializing')
    const response = await initializeSIP()
    if (response.status === 'success') {
      setSipStatus('registered')
      setIsInitialized(true)
      setIsRegistered(true)
    } else {
      setSipStatus('error')
      toast.error("SIP Initialization Failed", { description: response.message })
    }
  }, [])

  const register = useCallback(async () => {
    if (!isInitialized) {
      toast.error("SIP Not Initialized", { description: "SIP is not initialized. Please try again later." })
      return
    }

    if (isRegistered) {
      return // Already registered, do nothing
    }

    if (sipStatus === 'registering') {
      return // Already registering, do nothing
    }

    setSipStatus('registering')
    try {
      const response = await registerUserAgent()
      if (response.status === 'success') {
        setSipStatus('registered')
        setIsRegistered(true)
      } else if (response.status === 'warning') {
        // Registration already in progress, do nothing
      } else {
        setSipStatus('error')
        toast.error("SIP Registration Failed", { description: response.message })
      }
    } catch (error) {
      setSipStatus('error')
      toast.error("SIP Registration Failed", { description: "An error occurred while registering the user agent." })
    }
  }, [isInitialized, isRegistered, sipStatus])

  const unregister = useCallback(async () => {
    if (!isInitialized || !isRegistered) {
      return // Not initialized or not registered, do nothing
    }
    setSipStatus('unregistering')
    try {
      const response = await unregisterUserAgent()
      if (response.status === 'success') {
        setSipStatus('initialized')
        setIsRegistered(false)
      } else {
        toast.error("SIP Unregistration Failed", { description: response.message })
      }
    } catch (error) {
      toast.error("SIP Unregistration Failed", { description: "An error occurred while unregistering the user agent." })
    }
  }, [isInitialized, isRegistered])

  return (
    <SIPContext.Provider value={{
      sipStatus,
      isInitialized,
      isRegistered,
      initializeSIP: initializeSIPContext,
      register,
      unregister,
    }}>
      {children}
    </SIPContext.Provider>
  )
}

export function useSIP() {
  const context = useContext(SIPContext)
  if (context === undefined) {
    throw new Error('useSIP must be used within a SIPProvider')
  }
  return context
}
    
*/}