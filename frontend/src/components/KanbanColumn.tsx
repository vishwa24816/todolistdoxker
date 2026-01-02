'use client'

import { Task, TaskStatus } from '@taskboard/shared'
import TaskCard from './TaskCard'

interface KanbanColumnProps {
  title: string
  status: TaskStatus
  tasks: Task[]
  onTaskStatusChange?: (id: string, status: TaskStatus) => void
}

export default function KanbanColumn({ title, tasks, onTaskStatusChange }: KanbanColumnProps) {
  return (
    <div className="flex w-80 flex-shrink-0 flex-col rounded-lg bg-gray-100 p-4">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
        {title} ({tasks.length})
      </h3>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onStatusChange={onTaskStatusChange} />
        ))}
      </div>
    </div>
  )
}