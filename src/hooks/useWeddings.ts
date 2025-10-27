import { useState, useEffect } from 'react'
import { WeddingService } from '@/services/weddingService'
import { Database } from '@/lib/database.types'

type Wedding = Database['public']['Tables']['weddings']['Row']
type WeddingInsert = Database['public']['Tables']['weddings']['Insert']

export function useWeddings() {
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchWeddings = async () => {
    setLoading(true)
    setError(null)
    
    const { data, error: fetchError } = await WeddingService.getWeddingsByUser()
    
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setWeddings(data || [])
    }
    
    setLoading(false)
  }

  const createWedding = async (weddingData: WeddingInsert) => {
    const { data, error: createError } = await WeddingService.createWedding(weddingData)
    
    if (createError) {
      setError(createError.message)
      return { success: false, error: createError.message }
    } else {
      await fetchWeddings() // Refresh the list
      return { success: true, data }
    }
  }

  const updateWedding = async (weddingId: string, updates: Partial<Wedding>) => {
    const { data, error: updateError } = await WeddingService.updateWedding(weddingId, updates)
    
    if (updateError) {
      setError(updateError.message)
      return { success: false, error: updateError.message }
    } else {
      await fetchWeddings() // Refresh the list
      return { success: true, data }
    }
  }

  const deleteWedding = async (weddingId: string) => {
    const { error: deleteError } = await WeddingService.deleteWedding(weddingId)
    
    if (deleteError) {
      setError(deleteError.message)
      return { success: false, error: deleteError.message }
    } else {
      await fetchWeddings() // Refresh the list
      return { success: true }
    }
  }

  useEffect(() => {
    fetchWeddings()
  }, [])

  return {
    weddings,
    loading,
    error,
    createWedding,
    updateWedding,
    deleteWedding,
    refreshWeddings: fetchWeddings
  }
}

export function useWedding(weddingId: string | null) {
  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!weddingId) {
      setWedding(null)
      setLoading(false)
      return
    }

    const fetchWedding = async () => {
      setLoading(true)
      setError(null)
      
      const { data, error: fetchError } = await WeddingService.getWeddingById(weddingId)
      
      if (fetchError) {
        setError(fetchError.message)
      } else {
        setWedding(data)
      }
      
      setLoading(false)
    }

    fetchWedding()
  }, [weddingId])

  return { wedding, loading, error }
}