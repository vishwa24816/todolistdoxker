import ProtectedRoute from '@/components/ProtectedRoute'
import KanbanBoard from '@/components/KanbanBoard'

export default function Home() {
  return (
    <ProtectedRoute>
      <div className="flex h-screen flex-col bg-white">
        <header className="flex h-16 items-center justify-between border-b px-6">
          <h1 className="text-xl font-bold">Collaborative Task Board</h1>
        </header>
        <main className="flex-1 overflow-hidden">
          <KanbanBoard />
        </main>
      </div>
    </ProtectedRoute>
  )
}