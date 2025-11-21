import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card } from '../types'
import './CardItem.css'

interface CardItemProps {
  card: Card
  onEdit: (card: Card) => void
  onDelete: (id: number) => void
}

export default function CardItem({ card, onEdit, onDelete }: CardItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (window.confirm('Are you sure you want to delete this card?')) {
      onDelete(card.id)
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="card-item"
      onClick={() => onEdit(card)}
    >
      {card.labels.length > 0 && (
        <div className="card-labels">
          {card.labels.map((label) => (
            <span
              key={label.id}
              className="card-label"
              style={{ backgroundColor: label.color }}
              title={label.name}
            />
          ))}
        </div>
      )}

      <div className="card-title">{card.title}</div>

      {card.description && (
        <div className="card-description">{card.description}</div>
      )}

      {(card.due_date || card.completed) && (
        <div className="card-meta">
          {card.due_date && (
            <span className={`card-due-date ${card.completed ? 'completed' : ''}`}>
              📅 {new Date(card.due_date).toLocaleDateString()}
            </span>
          )}
          {card.completed && <span className="card-completed">✓</span>}
        </div>
      )}

      <button
        onClick={handleDelete}
        className="card-delete"
        title="Delete card"
      >
        ×
      </button>
    </div>
  )
}
