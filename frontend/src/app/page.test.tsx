import { render, screen } from '@testing-library/react'
import Home from './page'

describe('Home', () => {
  it('renders the task board title', () => {
    render(<Home />)
    const title = screen.getByText(/Collaborative Task Board/i)
    expect(title).toBeInTheDocument()
  })
})
