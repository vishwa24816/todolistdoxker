import { create } from 'zustand'
import { Task, TaskStatus, TaskPriority } from '@taskboard/shared'
import api from '../services/api'
import { wsClient, WSEvent } from '../services/ws'

interface TaskState {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  fetchTasks: () => Promise<void>
  createTask: (title: string, description?: string, priority?: TaskPriority) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  initWS: () => () => void
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,
  fetchTasks: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get<Task[]>('/tasks')
      set({ tasks: response.data, isLoading: false })
    } catch (err) {
      set({ error: 'Failed to fetch tasks', isLoading: false })
    }
  },
  createTask: async (title, description, priority) => {
    const tempId = `temp-${Date.now()}`
    const newTask: Task = {
      id: tempId,
      title,
      description,
      priority: priority || 'MEDIUM',
      status: 'TODO',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const previousTasks = get().tasks
    set({ tasks: [newTask, ...previousTasks] })

    try {
      const response = await api.post<Task>('/tasks', { title, description, priority })
      set({
        tasks: get().tasks.map((t) => (t.id === tempId ? response.data : t)),
      })
    } catch (err) {
      set({ tasks: previousTasks, error: 'Failed to create task' })
    }
  },
  updateTask: async (id, updates) => {
    const previousTasks = get().tasks
    set({
      tasks: previousTasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })

    try {
      const response = await api.put<Task>(`/tasks/${id}`, updates)
      set({
        tasks: get().tasks.map((t) => (t.id === id ? response.data : t)),
      })
    } catch (err) {
      set({ tasks: previousTasks, error: 'Failed to update task' })
    }
  },
  deleteTask: async (id) => {
    const previousTasks = get().tasks
    set({
      tasks: previousTasks.filter((t) => t.id !== id),
    })

    try {
      await api.delete(`/tasks/${id}`)
    } catch (err) {
      set({ tasks: previousTasks, error: 'Failed to delete task' })
    }
  },
  initWS: () => {
    wsClient.connect((event: WSEvent) => {
      const { tasks } = get()
      switch (event.event) {
        case 'TASK_CREATED':
          if (!tasks.some((t) => t.id === event.data.id)) {
            set({ tasks: [event.data, ...tasks] })
          }
          break
        case 'TASK_UPDATED':
          set({
            tasks: tasks.map((t) => (t.id === event.data.id ? event.data : t)),
          })
          break
        case 'TASK_DELETED':
          set({
            tasks: tasks.filter((t) => t.id !== event.data.id),
          })
          break
        default:
          break
      }
    })

    return () => wsClient.disconnect()
  },
}))
