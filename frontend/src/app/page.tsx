'use client'

import { useEffect, useState } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import KanbanBoard from '@/components/KanbanBoard'
import { useTaskStore } from '@/store/tasks'
import { useAuthStore } from '@/store/auth'
import CreateTaskModal from '@/components/CreateTaskModal'
import OfflineWarning from '@/components/OfflineWarning'

export default function Home() {
  const initWS = useTaskStore((state) => state.initWS)
  const logout = useAuthStore((state) => state.logout)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    return initWS()
  }, [initWS])

  return (
    <ProtectedRoute>
      <div className="flex h-screen flex-col bg-gray-50 text-black">
        <OfflineWarning />
        <header className="flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
          <h1 className="text-xl font-bold text-indigo-600">Collaborative Task Board</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              + New Task
            </button>
            <button
              onClick={() => logout()}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-hidden">
          <KanbanBoard />
        </main>
        <CreateTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      </div>
    </ProtectedRoute>
  )
}
