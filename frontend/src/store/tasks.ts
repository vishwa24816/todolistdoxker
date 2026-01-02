import { create } from 'zustand'
import { Task, TaskStatus, TaskPriority } from '@taskboard/shared'
import api from '../services/api'
import { wsClient, WSEvent } from '../services/ws'

interface PendingAction {
  id: string
  type: 'CREATE' | 'UPDATE' | 'DELETE'
  data: Partial<Task> | null
}

interface TaskState {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  pendingActions: PendingAction[]
  fetchTasks: () => Promise<void>
  createTask: (title: string, correlationId?: string, description?: string, priority?: TaskPriority) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  moveTaskLocally: (id: string, status: TaskStatus) => void
  initWS: () => () => void
  syncOfflineActions: () => Promise<void>
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,
  pendingActions: [],
  fetchTasks: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get<Task[]>('/tasks')
      set({ tasks: response.data, isLoading: false })
    } catch (err) {
      set({ error: 'Failed to fetch tasks', isLoading: false })
    }
  },
  createTask: async (title, correlationId, description, priority) => {
    const tempId = `temp-${Date.now()}`
    const newTask: Task = {
      id: tempId,
      correlationId,
      title,
      description,
      priority: priority || 'MEDIUM',
      status: 'TODO',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const previousTasks = get().tasks
    set({ tasks: [newTask, ...previousTasks] })

    if (!navigator.onLine) {
      set({
        pendingActions: [
          ...get().pendingActions,
          { id: tempId, type: 'CREATE', data: { title, correlationId, description, priority } },
        ],
      })
      return
    }

    try {
      const response = await api.post<Task>('/tasks', { title, correlationId, description, priority })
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

    if (!navigator.onLine) {
      if (id.startsWith('temp-')) {
        // Update the pending create action instead
        set({
          pendingActions: get().pendingActions.map((a) =>
            a.id === id ? { ...a, data: { ...a.data, ...updates } } : a
          ),
        })
      } else {
        set({
          pendingActions: [
            ...get().pendingActions,
            { id, type: 'UPDATE', data: updates },
          ],
        })
      }
      return
    }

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
    if (!id || id.startsWith('temp-')) {
      console.log('Deleting temporary or invalid task locally:', id)
      set({ tasks: get().tasks.filter((t) => t.id !== id) })
      return
    }

    console.log('Attempting to delete task from server:', id)
    const previousTasks = get().tasks
    set({
      tasks: previousTasks.filter((t) => t.id !== id),
    })

    if (!navigator.onLine) {
      set({
        pendingActions: [
          ...get().pendingActions,
          { id, type: 'DELETE', data: null },
        ],
      })
      return
    }

    try {
      await api.delete(`tasks/${encodeURIComponent(id)}`)
      console.log('Task deleted successfully on server')
    } catch (err) {
      console.error('Failed to delete task on server. Full error object:', err)
      set({ tasks: previousTasks, error: 'Failed to delete task. Please try again.' })
    }
  },
  moveTaskLocally: (id: string, status: TaskStatus) => {
    set({
      tasks: get().tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    })
  },
  syncOfflineActions: async () => {
    const actions = get().pendingActions
    if (actions.length === 0) return

    set({ pendingActions: [] })

    for (const action of actions) {
      try {
        if (action.type === 'CREATE') {
          const response = await api.post<Task>('/tasks', action.data)
          set({
            tasks: get().tasks.map((t) => (t.id === action.id ? response.data : t)),
          })
        } else if (action.type === 'UPDATE') {
          await api.put(`/tasks/${action.id}`, action.data)
        } else if (action.type === 'DELETE') {
          await api.delete(`/tasks/${action.id}`)
        }
      } catch (err) {
        console.error('Failed to sync offline action:', action, err)
      }
    }
    
    await get().fetchTasks()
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