import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { boardsAPI } from '../api/boards'
import { listsAPI } from '../api/lists'
import { cardsAPI } from '../api/cards'
import { useBoardStore } from '../store/boardStore'
import { Card, Label } from '../types'
import ListColumn from '../components/ListColumn'
import CardModal from '../components/CardModal'
import CardItem from '../components/CardItem'
import './BoardPage.css'

export default function BoardPage() {
  const { boardId } = useParams<{ boardId: string }>()
  const [loading, setLoading] = useState(true)
  const [isAddingList, setIsAddingList] = useState(false)
  const [newListTitle, setNewListTitle] = useState('')
  const [editingCard, setEditingCard] = useState<Card | null>(null)
  const [activeCard, setActiveCard] = useState<Card | null>(null)

  const { currentBoard, setCurrentBoard, updateCard, moveCard, addList, removeList, addCard, removeCard, updateList } =
    useBoardStore()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  useEffect(() => {
    if (boardId) {
      loadBoard(parseInt(boardId))
    }
  }, [boardId])

  const loadBoard = async (id: number) => {
    try {
      const data = await boardsAPI.getById(id)
      setCurrentBoard(data)
    } catch (error) {
      console.error('Failed to load board:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddList = async () => {
    if (newListTitle.trim() && currentBoard) {
      try {
        const newList = await listsAPI.create({
          title: newListTitle,
          board_id: currentBoard.id,
        })
        addList(newList)
        setNewListTitle('')
        setIsAddingList(false)
      } catch (error) {
        console.error('Failed to create list:', error)
      }
    }
  }

  const handleUpdateList = async (list: any) => {
    try {
      await listsAPI.update(list.id, { title: list.title })
      updateList(list.id, { title: list.title })
    } catch (error) {
      console.error('Failed to update list:', error)
    }
  }

  const handleDeleteList = async (id: number) => {
    try {
      await listsAPI.delete(id)
      removeList(id)
    } catch (error) {
      console.error('Failed to delete list:', error)
    }
  }

  const handleAddCard = async (listId: number, title: string) => {
    try {
      const newCard = await cardsAPI.create({ title, list_id: listId })
      addCard(newCard)
    } catch (error) {
      console.error('Failed to create card:', error)
    }
  }

  const handleUpdateCard = async (id: number, updates: Partial<Card>) => {
    try {
      await cardsAPI.update(id, updates)
      updateCard(id, updates)
    } catch (error) {
      console.error('Failed to update card:', error)
    }
  }

  const handleDeleteCard = async (id: number) => {
    try {
      await cardsAPI.delete(id)
      removeCard(id)
    } catch (error) {
      console.error('Failed to delete card:', error)
    }
  }

  const handleAddLabel = async (cardId: number, label: Partial<Label>) => {
    try {
      const newLabel = await cardsAPI.addLabel(cardId, label)
      const card = currentBoard?.lists
        ?.flatMap((l) => l.cards || [])
        .find((c) => c.id === cardId)

      if (card) {
        updateCard(cardId, {
          labels: [...card.labels, newLabel],
        })
        if (editingCard?.id === cardId) {
          setEditingCard({ ...editingCard, labels: [...editingCard.labels, newLabel] })
        }
      }
    } catch (error) {
      console.error('Failed to add label:', error)
    }
  }

  const handleDeleteLabel = async (labelId: number) => {
    try {
      await cardsAPI.deleteLabel(labelId)

      // Find card with this label
      const card = currentBoard?.lists
        ?.flatMap((l) => l.cards || [])
        .find((c) => c.labels.some((l) => l.id === labelId))

      if (card) {
        const updatedLabels = card.labels.filter((l) => l.id !== labelId)
        updateCard(card.id, { labels: updatedLabels })
        if (editingCard?.id === card.id) {
          setEditingCard({ ...editingCard, labels: updatedLabels })
        }
      }
    } catch (error) {
      console.error('Failed to delete label:', error)
    }
  }

  const handleDragStart = (event: any) => {
    const { active } = event
    const card = currentBoard?.lists
      ?.flatMap((l) => l.cards || [])
      .find((c) => c.id === active.id)
    setActiveCard(card || null)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as number
    const overId = over.id as number

    // Find source and destination lists
    const activeList = currentBoard?.lists?.find((list) =>
      list.cards?.some((card) => card.id === activeId)
    )
    const overList = currentBoard?.lists?.find(
      (list) => list.id === overId || list.cards?.some((card) => card.id === overId)
    )

    if (!activeList || !overList) return

    // If moving between lists
    if (activeList.id !== overList.id) {
      const overIsCard = overList.cards?.some((card) => card.id === overId)
      const newPosition = overIsCard
        ? overList.cards?.findIndex((card) => card.id === overId) || 0
        : overList.cards?.length || 0

      moveCard(activeId, overList.id, newPosition)
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveCard(null)

    if (!over) return

    const activeId = active.id as number
    const overId = over.id as number

    // Find the card's new list and position
    const newList = currentBoard?.lists?.find(
      (list) => list.id === overId || list.cards?.some((card) => card.id === overId)
    )

    if (!newList) return

    const cardIndex = newList.cards?.findIndex((card) => card.id === activeId)
    if (cardIndex === undefined || cardIndex === -1) return

    try {
      await cardsAPI.updatePosition(activeId, newList.id, cardIndex)
    } catch (error) {
      console.error('Failed to update card position:', error)
      // Reload board on error
      if (boardId) loadBoard(parseInt(boardId))
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    )
  }

  if (!currentBoard) {
    return <div className="error-state">Board not found</div>
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="board-page" style={{ backgroundColor: currentBoard.background_color }}>
        <div className="board-header">
          <h1 className="board-title">{currentBoard.title}</h1>
        </div>

        <div className="board-content">
          <div className="lists-container">
            {currentBoard.lists?.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                onAddCard={handleAddCard}
                onEditCard={setEditingCard}
                onDeleteCard={handleDeleteCard}
                onEditList={handleUpdateList}
                onDeleteList={handleDeleteList}
              />
            ))}

            <div className="add-list-column">
              {isAddingList ? (
                <div className="add-list-form">
                  <input
                    type="text"
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    placeholder="Enter list title..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddList()
                      if (e.key === 'Escape') {
                        setNewListTitle('')
                        setIsAddingList(false)
                      }
                    }}
                    autoFocus
                  />
                  <div className="add-list-actions">
                    <button onClick={handleAddList} className="btn-primary">
                      Add List
                    </button>
                    <button
                      onClick={() => {
                        setNewListTitle('')
                        setIsAddingList(false)
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setIsAddingList(true)} className="add-list-button">
                  + Add another list
                </button>
              )}
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeCard ? (
            <CardItem card={activeCard} onEdit={() => {}} onDelete={() => {}} />
          ) : null}
        </DragOverlay>
      </div>

      {editingCard && (
        <CardModal
          card={editingCard}
          onClose={() => setEditingCard(null)}
          onUpdate={handleUpdateCard}
          onAddLabel={handleAddLabel}
          onDeleteLabel={handleDeleteLabel}
        />
      )}
    </DndContext>
  )
}
