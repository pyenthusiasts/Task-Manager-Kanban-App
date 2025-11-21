import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { List, Card } from '../types'
import CardItem from './CardItem'
import './ListColumn.css'

interface ListColumnProps {
  list: List
  onAddCard: (listId: number, title: string) => void
  onEditCard: (card: Card) => void
  onDeleteCard: (id: number) => void
  onEditList: (list: List) => void
  onDeleteList: (id: number) => void
}

export default function ListColumn({
  list,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onEditList,
  onDeleteList,
}: ListColumnProps) {
  const [isAddingCard, setIsAddingCard] = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editedTitle, setEditedTitle] = useState(list.title)

  const { setNodeRef } = useDroppable({
    id: list.id,
  })

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(list.id, newCardTitle)
      setNewCardTitle('')
      setIsAddingCard(false)
    }
  }

  const handleUpdateTitle = () => {
    if (editedTitle.trim() && editedTitle !== list.title) {
      onEditList({ ...list, title: editedTitle })
    }
    setIsEditingTitle(false)
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this list?')) {
      onDeleteList(list.id)
    }
  }

  return (
    <div className="list-column">
      <div className="list-header">
        {isEditingTitle ? (
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleUpdateTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleUpdateTitle()
              if (e.key === 'Escape') {
                setEditedTitle(list.title)
                setIsEditingTitle(false)
              }
            }}
            autoFocus
            className="list-title-input"
          />
        ) : (
          <h3 className="list-title" onClick={() => setIsEditingTitle(true)}>
            {list.title}
          </h3>
        )}
        <button onClick={handleDelete} className="list-delete" title="Delete list">
          ×
        </button>
      </div>

      <div ref={setNodeRef} className="list-cards">
        <SortableContext
          items={list.cards?.map((c) => c.id) || []}
          strategy={verticalListSortingStrategy}
        >
          {list.cards?.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              onEdit={onEditCard}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>
      </div>

      <div className="list-footer">
        {isAddingCard ? (
          <div className="add-card-form">
            <textarea
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Enter card title..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleAddCard()
                }
                if (e.key === 'Escape') {
                  setNewCardTitle('')
                  setIsAddingCard(false)
                }
              }}
              autoFocus
              rows={3}
            />
            <div className="add-card-actions">
              <button onClick={handleAddCard} className="btn-primary">
                Add Card
              </button>
              <button
                onClick={() => {
                  setNewCardTitle('')
                  setIsAddingCard(false)
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAddingCard(true)}
            className="add-card-button"
          >
            + Add a card
          </button>
        )}
      </div>
    </div>
  )
}
