'use client'

import { Task, TaskStatus } from '@taskboard/shared'
import TaskCard from './TaskCard'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

interface KanbanColumnProps {
  id: string
  title: string
  status: TaskStatus
  tasks: Task[]
  onTaskStatusChange?: (id: string, status: TaskStatus) => void
}

export default function KanbanColumn({ id, title, tasks, onTaskStatusChange }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id,
  })

  return (
    <div
      ref={setNodeRef}
      className="flex w-80 flex-shrink-0 flex-col rounded-lg bg-gray-100 p-4 dark:bg-zinc-800/40"
    >
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-300">
        {title} ({tasks.length})
      </h3>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onStatusChange={onTaskStatusChange} />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}