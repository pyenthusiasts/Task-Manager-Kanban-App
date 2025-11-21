import { Link } from 'react-router-dom'
import { Board } from '../types'
import './BoardCard.css'

interface BoardCardProps {
  board: Board
  onDelete: (id: number) => void
}

export default function BoardCard({ board, onDelete }: BoardCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    if (window.confirm('Are you sure you want to delete this board?')) {
      onDelete(board.id)
    }
  }

  return (
    <Link to={`/board/${board.id}`} className="board-card" style={{ backgroundColor: board.background_color }}>
      <div className="board-card-content">
        <h3 className="board-card-title">{board.title}</h3>
        {board.description && <p className="board-card-description">{board.description}</p>}
      </div>
      <button onClick={handleDelete} className="board-card-delete" title="Delete board">
        ×
      </button>
    </Link>
  )
}
