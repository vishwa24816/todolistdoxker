import { render, screen, fireEvent } from '@testing-library/react'
import TaskCard from './TaskCard'
import { vi } from 'vitest'

describe('TaskCard', () => {
  it('renders with description', () => {
    const task = { id: '1', title: 'Task', description: 'Desc', priority: 'MEDIUM', status: 'TODO' }
    render(<TaskCard task={task as any} />)
    expect(screen.getByText('Task')).toBeInTheDocument()
    expect(screen.getByText('Desc')).toBeInTheDocument()
  })

  it('renders without description', () => {
    const task = { id: '1', title: 'Task', priority: 'MEDIUM', status: 'TODO' }
    render(<TaskCard task={task as any} />)
    expect(screen.getByText('Task')).toBeInTheDocument()
    expect(screen.queryByText('Desc')).not.toBeInTheDocument()
  })

  it('calls onStatusChange when status is changed', () => {
    const onStatusChange = vi.fn()
    const task = { id: '1', title: 'Task', priority: 'MEDIUM', status: 'TODO' }
    render(<TaskCard task={task as any} onStatusChange={onStatusChange} />)
    
    fireEvent.change(screen.getByLabelText(/Change status/i), { target: { value: 'IN_PROGRESS' } })
    
    expect(onStatusChange).toHaveBeenCalledWith('1', 'IN_PROGRESS')
  })
})