import { apiClient } from './client'
import { Card, Label } from '../types'

export const cardsAPI = {
  create: async (data: Partial<Card>): Promise<Card> => {
    const response = await apiClient.post('/cards', data)
    return response.data
  },

  getById: async (id: number): Promise<Card> => {
    const response = await apiClient.get(`/cards/${id}`)
    return response.data
  },

  update: async (id: number, data: Partial<Card>): Promise<Card> => {
    const response = await apiClient.put(`/cards/${id}`, data)
    return response.data
  },

  updatePosition: async (id: number, listId: number, position: number): Promise<Card> => {
    const response = await apiClient.patch(`/cards/${id}/position`, {
      list_id: listId,
      position,
    })
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/cards/${id}`)
  },

  addLabel: async (cardId: number, data: Partial<Label>): Promise<Label> => {
    const response = await apiClient.post(`/cards/${cardId}/labels`, data)
    return response.data
  },

  deleteLabel: async (labelId: number): Promise<void> => {
    await apiClient.delete(`/cards/labels/${labelId}`)
  },
}
