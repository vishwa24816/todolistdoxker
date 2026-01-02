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
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Initialize WebSockets
  useEffect(() => {
    return initWS()
  }, [initWS])

  // Toggle Dark Mode class on <html> element
  useEffect(() => {
    const root = window.document.documentElement
    if (isDarkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [isDarkMode])

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
        <OfflineWarning />
        <header className="flex h-16 items-center justify-between border-b px-6 shadow-sm bg-white dark:bg-zinc-800 dark:border-zinc-700">
          <h1 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">Collaborative Task Board</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              + New Task
            </button>
            <button
              onClick={() => logout()}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="h-[calc(100vh-64px)] overflow-hidden">
          <KanbanBoard />
        </main>
        <CreateTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      </div>
    </ProtectedRoute>
  )
}
