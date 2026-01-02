'use client'

import { useEffect, useCallback } from 'react'
import { useTaskStore } from '@/store/tasks'
import KanbanColumn from './KanbanColumn'
import { TaskStatus } from '@taskboard/shared'

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'DONE', title: 'Done' },
]

export default function KanbanBoard() {
  const { tasks, fetchTasks, updateTask, isLoading } = useTaskStore()

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const handleStatusChange = useCallback(
    async (id: string, status: TaskStatus) => {
      await updateTask(id, { status })
    },
    [updateTask]
  )

  if (isLoading && tasks.length === 0) {
    return <div className="p-8 text-center">Loading tasks...</div>
  }

  return (
    <div className="flex h-full gap-6 overflow-x-auto p-6">
      {COLUMNS.map((column) => (
        <KanbanColumn
          key={column.id}
          title={column.title}
          status={column.id}
          tasks={tasks.filter((t) => t.status === column.id)}
          onTaskStatusChange={handleStatusChange}
        />
      ))}
    </div>
  )
}