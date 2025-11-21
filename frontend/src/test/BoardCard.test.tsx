import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import BoardCard from '../components/BoardCard'
import { Board } from '../types'

const mockBoard: Board = {
  id: 1,
  title: 'Test Board',
  description: 'Test Description',
  background_color: '#0079bf',
  user_id: 1,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

const renderBoardCard = (onDelete = vi.fn()) => {
  return render(
    <BrowserRouter>
      <BoardCard board={mockBoard} onDelete={onDelete} />
    </BrowserRouter>
  )
}

describe('BoardCard', () => {
  it('renders board information', () => {
    renderBoardCard()
    expect(screen.getByText('Test Board')).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
  })

  it('calls onDelete when delete button is clicked', () => {
    const mockDelete = vi.fn()
    window.confirm = vi.fn(() => true)

    renderBoardCard(mockDelete)

    const deleteButton = screen.getByTitle('Delete board')
    fireEvent.click(deleteButton)

    expect(mockDelete).toHaveBeenCalledWith(1)
  })

  it('does not call onDelete if confirmation is cancelled', () => {
    const mockDelete = vi.fn()
    window.confirm = vi.fn(() => false)

    renderBoardCard(mockDelete)

    const deleteButton = screen.getByTitle('Delete board')
    fireEvent.click(deleteButton)

    expect(mockDelete).not.toHaveBeenCalled()
  })
})
