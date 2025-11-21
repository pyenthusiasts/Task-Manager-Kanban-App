import { useState } from 'react'
import { Card, Label } from '../types'
import './Modal.css'
import './CardModal.css'

interface CardModalProps {
  card: Card
  onClose: () => void
  onUpdate: (id: number, updates: Partial<Card>) => void
  onAddLabel: (cardId: number, label: Partial<Label>) => void
  onDeleteLabel: (labelId: number) => void
}

const labelColors = [
  { name: 'Red', color: '#eb5a46' },
  { name: 'Yellow', color: '#f2d600' },
  { name: 'Green', color: '#61bd4f' },
  { name: 'Blue', color: '#0079bf' },
  { name: 'Purple', color: '#c377e0' },
  { name: 'Pink', color: '#ff78cb' },
]

export default function CardModal({
  card,
  onClose,
  onUpdate,
  onAddLabel,
  onDeleteLabel,
}: CardModalProps) {
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description || '')
  const [dueDate, setDueDate] = useState(
    card.due_date ? card.due_date.split('T')[0] : ''
  )
  const [completed, setCompleted] = useState(card.completed)
  const [showLabelInput, setShowLabelInput] = useState(false)
  const [newLabelName, setNewLabelName] = useState('')
  const [newLabelColor, setNewLabelColor] = useState(labelColors[0].color)

  const handleSave = () => {
    const updates: Partial<Card> = {
      title,
      description,
      completed,
    }

    if (dueDate) {
      updates.due_date = new Date(dueDate).toISOString()
    }

    onUpdate(card.id, updates)
    onClose()
  }

  const handleAddLabel = () => {
    if (newLabelName.trim()) {
      onAddLabel(card.id, { name: newLabelName, color: newLabelColor })
      setNewLabelName('')
      setShowLabelInput(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal card-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Card</h2>
          <button onClick={onClose} className="modal-close">
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a more detailed description..."
              rows={5}
            />
          </div>

          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
              />
              Mark as completed
            </label>
          </div>

          <div className="form-group">
            <label>Labels</label>
            <div className="labels-container">
              {card.labels.map((label) => (
                <div
                  key={label.id}
                  className="label-tag"
                  style={{ backgroundColor: label.color }}
                >
                  <span>{label.name}</span>
                  <button
                    onClick={() => onDeleteLabel(label.id)}
                    className="label-remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {showLabelInput ? (
              <div className="add-label-form">
                <input
                  type="text"
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  placeholder="Label name"
                  autoFocus
                />
                <div className="label-colors">
                  {labelColors.map((labelColor) => (
                    <button
                      key={labelColor.color}
                      type="button"
                      className={`label-color ${
                        newLabelColor === labelColor.color ? 'active' : ''
                      }`}
                      style={{ backgroundColor: labelColor.color }}
                      onClick={() => setNewLabelColor(labelColor.color)}
                      title={labelColor.name}
                    />
                  ))}
                </div>
                <div className="add-label-actions">
                  <button onClick={handleAddLabel} className="btn-primary">
                    Add
                  </button>
                  <button
                    onClick={() => setShowLabelInput(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowLabelInput(true)}
                className="btn-secondary"
                style={{ marginTop: '8px' }}
              >
                + Add Label
              </button>
            )}
          </div>

          <div className="modal-actions">
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleSave} className="btn-primary">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
