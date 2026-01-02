import ProtectedRoute from '@/components/ProtectedRoute'

export default function Home() {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col items-center justify-center p-24">
        <h1 className="text-4xl font-bold">Collaborative Task Board</h1>
        <p className="mt-4 text-xl text-gray-600">
          A real-time collaborative task management system.
        </p>
      </div>
    </ProtectedRoute>
  )
}
