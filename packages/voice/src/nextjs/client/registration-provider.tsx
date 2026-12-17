'use client'

import React, { useState, useCallback, useEffect, useRef, ReactNode } from 'react'
import { initializeSIP, 
    registerUserAgent, 
    unregisterUserAgent, 
    handleRegistrationStateChange,
 } from '../../core/call'

import { type ConnectionState, type RegistrationState, type SIPConfig, type SIPStatus, type TransportStatus } from '../../core/types'
import { removeConnectionListener, addConnectionListener } from '../../core/network'
import { VoiceContext, useVoice, type NetworkStatus } from './contexts'

/** An error the app should show the user, for example as a toast. */
export type VoiceError = { title: string; description: string }

export type CredentialsGetter = () => SIPConfig | null | Promise<SIPConfig | null>

export interface RegistrationProviderProps {
  children: ReactNode
  /** Returns the SIP server and credentials, or null when none are set. */
  getCredentials: CredentialsGetter
  onError?: (error: VoiceError) => void
  /** Initialize and register as soon as the provider mounts. Default true. */
  autoConnect?: boolean
}


export function RegistrationProvider({ children, getCredentials, onError, autoConnect = true }: RegistrationProviderProps) {
  const getCredentialsRef = useRef(getCredentials)
  const onErrorRef = useRef(onError)
  useEffect(() => {
    getCredentialsRef.current = getCredentials
    onErrorRef.current = onError
  })
  const notify = useCallback((title: string, description: string) => {
    onErrorRef.current?.({ title, description })
  }, [])

  const [sipStatus, setSipStatus] = useState<SIPStatus>('uninitialized')
  const [transportStatus, setTransportStatus] = useState<TransportStatus>('disconnected' )
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>(
    typeof navigator !== 'undefined' ? (navigator.onLine ? 'online' : 'offline') : 'online'
  )

  const [isInitialized, setIsInitialized] = useState(false)
  const [isRegistered, setIsRegistered] = useState(false)
  const [reconnectionAttempt, setReconnectionAttempt] = useState(0)

    useEffect(() => {
      const handleOnline = () => {
        console.log('Network: Online')
        setNetworkStatus('online')
        setReconnectionAttempt(0) /// Reset reconnection attempts
      }
  
      const handleOffline = () => {
        console.log('Network: Offline')
        setNetworkStatus('offline')
        setTransportStatus('disconnected')
        setSipStatus('disconnected')
      }
  
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)
  
      return () => {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
      }
    }, [])

  const handleConnectionState = useCallback((state: ConnectionState) => {
    setTransportStatus(state.transport)
    setSipStatus(state.sip)

    setIsInitialized(state.transport === 'connected')
    setIsRegistered(state.sip === 'registered')

    if (typeof state.reconnectionAttempt === 'number') {
      setReconnectionAttempt(state.reconnectionAttempt)
    }

    if (state.transport === 'disconnected' && networkStatus === 'online') {
      notify("Connection Lost", `Attempting to reconnect... (${reconnectionAttempt}/3)`)
    }

    if (state.lastError) {
      notify("Connection Error", state.lastError.message)
    }

  }, [networkStatus, reconnectionAttempt, notify])

  useEffect(() => {
    addConnectionListener(handleConnectionState)
    return () => removeConnectionListener(handleConnectionState)
  }, [handleConnectionState])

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
    setTransportStatus('connecting')

    const response = await initializeSIP(await getCredentialsRef.current())
    if (response.status === 'success') {
      setSipStatus('registered')
      setIsInitialized(true)
      setIsRegistered(true)
    } else {
      setSipStatus('error')
      notify("SIP Initialization Failed", response.message)
    }
  }, [notify])

  const register = useCallback(async () => {
    if (!isInitialized) {
      notify("SIP Not Initialized", "SIP is not initialized. Please try again later.")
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
        notify("SIP Registration Failed", response.message)
      }
    } catch (error) {
      setSipStatus('error')
      notify("SIP Registration Failed", "An error occurred while registering the user agent.")
    }
  }, [isInitialized, isRegistered, sipStatus, notify])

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
        notify("SIP Unregistration Failed", response.message)
      }
    } catch (error) {
      notify("SIP Unregistration Failed", "An error occurred while unregistering the user agent.")
    }
  }, [isInitialized, isRegistered, notify])

  return (
    <VoiceContext.Provider value={{
      sipStatus,
      transportStatus,
      networkStatus,
      isInitialized,
      isRegistered,
      reconnectionAttempt,
      initializeSIP: initializeSIPContext,
      register,
      unregister,
    }}>
      {autoConnect && <AutoConnect />}
      {children}
    </VoiceContext.Provider>
  )
}

/** Was SIPInitializer in apps/web: initialize once, then register. */
function AutoConnect() {
  const { sipStatus, isInitialized, isRegistered, initializeSIP, register } = useVoice()

  useEffect(() => {
    if (sipStatus === 'uninitialized') {
      initializeSIP()
    }
  }, [sipStatus, initializeSIP])

  useEffect(() => {
    if (isInitialized && !isRegistered && sipStatus !== 'registering') {
      register()
    }
  }, [isInitialized, isRegistered, sipStatus, register])

  return null
}
