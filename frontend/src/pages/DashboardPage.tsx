import { useState, useEffect } from 'react'
import { boardsAPI } from '../api/boards'
import { Board } from '../types'
import BoardCard from '../components/BoardCard'
import CreateBoardModal from '../components/CreateBoardModal'
import './DashboardPage.css'

export default function DashboardPage() {
  const [boards, setBoards] = useState<Board[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    loadBoards()
  }, [])

  const loadBoards = async () => {
    try {
      const data = await boardsAPI.getAll()
      setBoards(data)
    } catch (error) {
      console.error('Failed to load boards:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBoard = async (data: {
    title: string
    description: string
    background_color: string
  }) => {
    try {
      const newBoard = await boardsAPI.create(data)
      setBoards([newBoard, ...boards])
      setShowCreateModal(false)
    } catch (error) {
      console.error('Failed to create board:', error)
    }
  }

  const handleDeleteBoard = async (id: number) => {
    try {
      await boardsAPI.delete(id)
      setBoards(boards.filter((b) => b.id !== id))
    } catch (error) {
      console.error('Failed to delete board:', error)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>My Boards</h1>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            + Create Board
          </button>
        </div>

        {boards.length === 0 ? (
          <div className="empty-state">
            <p>No boards yet. Create your first board to get started!</p>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              Create Your First Board
            </button>
          </div>
        ) : (
          <div className="boards-grid">
            {boards.map((board) => (
              <BoardCard key={board.id} board={board} onDelete={handleDeleteBoard} />
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateBoardModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateBoard}
        />
      )}
    </div>
  )
}
