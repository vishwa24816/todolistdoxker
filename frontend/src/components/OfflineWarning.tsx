'use client'

import { useEffect, useState } from 'react'
import { useTaskStore } from '@/store/tasks'

export default function OfflineWarning() {
  const [isOffline, setIsOffline] = useState(false)
  const syncOfflineActions = useTaskStore((state) => state.syncOfflineActions)

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false)
      syncOfflineActions()
    }
    const handleOffline = () => setIsOffline(true)

    setIsOffline(!navigator.onLine)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (!isOffline) return null

  return (
    <div className="bg-amber-500 p-2 text-center text-sm font-medium text-white">
      You are currently offline. Changes will not be saved.
    </div>
  )
}
