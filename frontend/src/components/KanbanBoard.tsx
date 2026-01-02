'use client'

import { useEffect, useCallback, useState } from 'react'
import { useTaskStore } from '@/store/tasks'
import KanbanColumn from './KanbanColumn'
import { TaskStatus } from '@taskboard/shared'
import {
  DndContext,
  DragOverEvent,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  rectIntersection,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import TaskCard from './TaskCard'

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'DONE', title: 'Done' },
]

export default function KanbanBoard() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const tasks = useTaskStore((state) => state.tasks)
  const fetchTasks = useTaskStore((state) => state.fetchTasks)
  const updateTask = useTaskStore((state) => state.updateTask)
  const moveTaskLocally = useTaskStore((state) => state.moveTaskLocally)
  const isLoading = useTaskStore((state) => state.isLoading)

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }, [])

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event
      if (!over) return

      const activeId = active.id as string
      const overId = over.id as string

      const activeTask = tasks.find((t) => t.id === activeId)
      if (!activeTask) return

      let overStatus: TaskStatus | null = null
      if (['TODO', 'IN_PROGRESS', 'DONE'].includes(overId)) {
        overStatus = overId as TaskStatus
      } else {
        const overTask = tasks.find((t) => t.id === overId)
        if (overTask) {
          overStatus = overTask.status
        }
      }

      if (overStatus && activeTask.status !== overStatus) {
        moveTaskLocally(activeId, overStatus)
      }
    },
    [tasks, moveTaskLocally]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveId(null)
      if (!over) return

      const activeId = active.id as string
      const activeTask = tasks.find((t) => t.id === activeId)
      
      if (activeTask) {
        // Persist the current status (which was updated by onDragOver)
        updateTask(activeId, { status: activeTask.status })
      }
    },
    [tasks, updateTask]
  )

  const handleStatusChange = useCallback(
    async (id: string, status: TaskStatus) => {
      await updateTask(id, { status })
    },
    [updateTask]
  )

  if (isLoading && tasks.length === 0) {
    return <div className="p-8 text-center text-foreground bg-background">Loading tasks...</div>
  }

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-6 overflow-x-auto p-6 bg-background">
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.id}
            id={column.id}
            title={column.title}
            status={column.id}
            tasks={tasks.filter((t) => t.status === column.id)}
            onTaskStatusChange={handleStatusChange}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <div className="w-80 opacity-80">
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}