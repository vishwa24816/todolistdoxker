'use client'

import { Task, TaskStatus } from '@taskboard/shared'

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
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-2 flex items-start justify-between">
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
          className="text-xs border rounded p-1 bg-gray-50"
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