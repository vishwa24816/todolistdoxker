'use client'

import { Task, TaskStatus } from '@taskboard/shared'
import { useTaskStore } from '@/store/tasks'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface TaskCardProps {
  task: Task
  onStatusChange?: (id: string, status: TaskStatus) => void
}

const PRIORITY_COLORS = {

  LOW: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',

  MEDIUM: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',

  HIGH: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',

}



export default function TaskCard({ task, onStatusChange }: TaskCardProps) {

  const deleteTask = useTaskStore((state) => state.deleteTask)

  const {

    attributes,

    listeners,

    setNodeRef,

    transform,

    transition,

    isDragging,

  } = useSortable({ id: task.id })



  const style = {

    transform: CSS.Transform.toString(transform),

    transition,

    opacity: isDragging ? 0.5 : 1,

  }



  return (

    <div
      ref={setNodeRef}
      style={style}
      className="group relative rounded-md border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md flex gap-3 dark:bg-zinc-800 dark:border-zinc-700"
    >
      <button
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (window.confirm('Are you sure you want to delete this task?')) {
                      console.log('Delete button clicked for task:', task.id)
                      deleteTask(task.id)
                    }
                  }}
        
        className="absolute top-2 right-2 text-gray-400 hover:text-red-500 z-50 dark:text-zinc-500 dark:hover:text-red-400 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors"
        aria-label="Delete task"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>

      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="flex cursor-grab items-center text-gray-400 hover:text-gray-600 dark:text-zinc-500 dark:hover:text-zinc-300 active:cursor-grabbing"
        aria-label="Drag handle"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
        </svg>
      </div>

      <div className="flex-1 min-w-0 pr-6">

                <div className="mb-2 flex items-start justify-between pr-6">

                  <div className="min-w-0">

                    <h4 className="text-sm font-medium text-gray-900 truncate dark:text-zinc-100">{task.title}</h4>

                    {task.correlationId && (

                      <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-500">

                        #{task.correlationId}

                      </span>

                    )}

                  </div>

                  <span

                    className={`rounded px-2 py-0.5 text-xs font-semibold shrink-0 ${

                      PRIORITY_COLORS[task.priority]

                    }`}

                  >

                    {task.priority}

                  </span>

                </div>

        

        {task.description && (
          <p className="text-xs text-gray-500 line-clamp-2 dark:text-zinc-400">{task.description}</p>
        )}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[9px] font-mono text-gray-300 dark:text-zinc-600 truncate mr-2" title={task.id}>
            ID: {task.id}
          </span>
        </div>
      </div>
    </div>

  )

}




