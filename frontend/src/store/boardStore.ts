import { create } from 'zustand'
import { Board, List, Card } from '../types'

interface BoardStore {
  currentBoard: Board | null
  setCurrentBoard: (board: Board) => void
  updateList: (listId: number, updates: Partial<List>) => void
  updateCard: (cardId: number, updates: Partial<Card>) => void
  moveCard: (cardId: number, newListId: number, newPosition: number) => void
  addList: (list: List) => void
  removeList: (listId: number) => void
  addCard: (card: Card) => void
  removeCard: (cardId: number) => void
}

export const useBoardStore = create<BoardStore>((set) => ({
  currentBoard: null,

  setCurrentBoard: (board) => set({ currentBoard: board }),

  updateList: (listId, updates) =>
    set((state) => {
      if (!state.currentBoard) return state

      return {
        currentBoard: {
          ...state.currentBoard,
          lists: state.currentBoard.lists?.map((list) =>
            list.id === listId ? { ...list, ...updates } : list
          ),
        },
      }
    }),

  updateCard: (cardId, updates) =>
    set((state) => {
      if (!state.currentBoard) return state

      return {
        currentBoard: {
          ...state.currentBoard,
          lists: state.currentBoard.lists?.map((list) => ({
            ...list,
            cards: list.cards?.map((card) =>
              card.id === cardId ? { ...card, ...updates } : card
            ),
          })),
        },
      }
    }),

  moveCard: (cardId, newListId, newPosition) =>
    set((state) => {
      if (!state.currentBoard) return state

      let movedCard: Card | null = null
      let sourceListId: number | null = null

      // Find and remove card from source list
      const listsWithoutCard = state.currentBoard.lists?.map((list) => {
        const cardIndex = list.cards?.findIndex((c) => c.id === cardId) ?? -1
        if (cardIndex !== -1) {
          movedCard = list.cards![cardIndex]
          sourceListId = list.id
          return {
            ...list,
            cards: list.cards?.filter((c) => c.id !== cardId),
          }
        }
        return list
      })

      if (!movedCard) return state

      // Add card to destination list
      const updatedLists = listsWithoutCard?.map((list) => {
        if (list.id === newListId) {
          const cards = [...(list.cards || [])]
          cards.splice(newPosition, 0, { ...movedCard!, list_id: newListId, position: newPosition })
          return { ...list, cards }
        }
        return list
      })

      return {
        currentBoard: {
          ...state.currentBoard,
          lists: updatedLists,
        },
      }
    }),

  addList: (list) =>
    set((state) => {
      if (!state.currentBoard) return state

      return {
        currentBoard: {
          ...state.currentBoard,
          lists: [...(state.currentBoard.lists || []), { ...list, cards: [] }],
        },
      }
    }),

  removeList: (listId) =>
    set((state) => {
      if (!state.currentBoard) return state

      return {
        currentBoard: {
          ...state.currentBoard,
          lists: state.currentBoard.lists?.filter((list) => list.id !== listId),
        },
      }
    }),

  addCard: (card) =>
    set((state) => {
      if (!state.currentBoard) return state

      return {
        currentBoard: {
          ...state.currentBoard,
          lists: state.currentBoard.lists?.map((list) =>
            list.id === card.list_id
              ? { ...list, cards: [...(list.cards || []), card] }
              : list
          ),
        },
      }
    }),

  removeCard: (cardId) =>
    set((state) => {
      if (!state.currentBoard) return state

      return {
        currentBoard: {
          ...state.currentBoard,
          lists: state.currentBoard.lists?.map((list) => ({
            ...list,
            cards: list.cards?.filter((card) => card.id !== cardId),
          })),
        },
      }
    }),
}))
