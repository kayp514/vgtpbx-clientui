'use client'

import { useCallback, useMemo } from 'react'
import type { UserStatus } from '../../core/types'
import { useRealtimeClient } from './connection-context'

export function usePresence() {
  const { setPresence, presenceState } = useRealtimeClient()

  const presenceUpdates = useMemo(() => Array.from(presenceState.values()), [presenceState])

  const updatePresence = useCallback(
    (status: UserStatus, customMessage?: string) => {
      setPresence({ status, customMessage })
    },
    [setPresence]
  )

  return {
    updatePresence,
    presenceState,
    presenceUpdates,
  }
}
