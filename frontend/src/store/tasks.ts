import { create } from 'zustand'
import { Task, TaskStatus, TaskPriority } from '@taskboard/shared'
import api from '../services/api'

interface TaskState {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  fetchTasks: () => Promise<void>
  createTask: (title: string, description?: string, priority?: TaskPriority) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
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
    set({ isLoading: true, error: null })
    try {
      const response = await api.post<Task>('/tasks', { title, description, priority })
      set({ tasks: [response.data, ...get().tasks], isLoading: false })
    } catch (err) {
      set({ error: 'Failed to create task', isLoading: false })
    }
  },
  updateTask: async (id, updates) => {
    try {
      const response = await api.put<Task>(`/tasks/${id}`, updates)
      set({
        tasks: get().tasks.map((t) => (t.id === id ? response.data : t)),
      })
    } catch (err) {
      set({ error: 'Failed to update task' })
    }
  },
  deleteTask: async (id) => {
    try {
      await api.delete(`/tasks/${id}`)
      set({
        tasks: get().tasks.filter((t) => t.id !== id),
      })
    } catch (err) {
      set({ error: 'Failed to delete task' })
    }
  },
}))
