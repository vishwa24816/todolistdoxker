'use client'

import { Task, TaskStatus } from '@taskboard/shared'
import { useTaskStore } from '@/store/tasks'

interface TaskCardProps {
  task: Task
  onStatusChange?: (id: string, status: TaskStatus) => void
}

const PRIORITY_COLORS = {
  LOW: 'bg-blue-100 text-blue-800',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-red-100 text-red-800',
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE', label: 'Done' },
]

export default function TaskCard({ task, onStatusChange }: TaskCardProps) {
  const deleteTask = useTaskStore((state) => state.deleteTask)

  return (
    <div className="group relative rounded-md border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <button
        onClick={() => deleteTask(task.id)}
        className="absolute top-2 right-2 hidden text-gray-400 hover:text-red-500 group-hover:block"
        aria-label="Delete task"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
      <div className="mb-2 flex items-start justify-between pr-6">
        <h4 className="text-sm font-medium text-gray-900">{task.title}</h4>
        <span
          className={`rounded px-2 py-0.5 text-xs font-semibold ${
            PRIORITY_COLORS[task.priority]
          }`}
        >
          {task.priority}
        </span>
      </div>
      {task.description && (
        <p className="mb-3 text-xs text-gray-500 line-clamp-2">{task.description}</p>
      )}
      <div className="mt-2 flex items-center gap-2">
        <select
          aria-label="Change status"
          className="text-xs border rounded p-1 bg-gray-50 text-black"
          value={task.status}
          onChange={(e) => onStatusChange?.(task.id, e.target.value as TaskStatus)}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}