import { useState, useEffect } from 'react'
import { FamilyService, FamilyWithGuests } from '@/services/familyService'
import { GuestService } from '@/services/guestService'
import { Database } from '@/lib/database.types'

type Family = Database['public']['Tables']['families']['Row']
type FamilyInsert = Database['public']['Tables']['families']['Insert']
type Guest = Database['public']['Tables']['guests']['Row']
type GuestInsert = Database['public']['Tables']['guests']['Insert']

export function useFamilies(weddingId: string | null) {
  const [families, setFamilies] = useState<FamilyWithGuests[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchFamilies = async () => {
    if (!weddingId) return
    
    setLoading(true)
    setError(null)
    
    const { data, error: fetchError } = await FamilyService.getFamiliesByWedding(weddingId)
    
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setFamilies(data || [])
    }
    
    setLoading(false)
  }

  const createFamily = async (familyData: Omit<FamilyInsert, 'invitation_token'>) => {
    const { data, error: createError } = await FamilyService.createFamily(familyData)
    
    if (createError) {
      setError(createError.message)
      return { success: false, error: createError.message }
    } else {
      await fetchFamilies() // Refresh the list
      return { success: true, data }
    }
  }

  const updateFamily = async (familyId: string, updates: Partial<Family>) => {
    const { data, error: updateError } = await FamilyService.updateFamily(familyId, updates)
    
    if (updateError) {
      setError(updateError.message)
      return { success: false, error: updateError.message }
    } else {
      await fetchFamilies() // Refresh the list
      return { success: true, data }
    }
  }

  const deleteFamily = async (familyId: string) => {
    const { error: deleteError } = await FamilyService.deleteFamily(familyId)
    
    if (deleteError) {
      setError(deleteError.message)
      return { success: false, error: deleteError.message }
    } else {
      await fetchFamilies() // Refresh the list
      return { success: true }
    }
  }

  const regenerateToken = async (familyId: string) => {
    const { data, error: tokenError } = await FamilyService.regenerateInvitationToken(familyId)
    
    if (tokenError) {
      setError(tokenError.message)
      return { success: false, error: tokenError.message }
    } else {
      await fetchFamilies() // Refresh the list
      return { success: true, data }
    }
  }

  useEffect(() => {
    fetchFamilies()
  }, [weddingId])

  return {
    families,
    loading,
    error,
    createFamily,
    updateFamily,
    deleteFamily,
    regenerateToken,
    refreshFamilies: fetchFamilies
  }
}

export function useFamily(familyId: string | null) {
  const [family, setFamily] = useState<FamilyWithGuests | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!familyId) {
      setFamily(null)
      setLoading(false)
      return
    }

    const fetchFamily = async () => {
      setLoading(true)
      setError(null)
      
      const { data, error: fetchError } = await FamilyService.getFamilyById(familyId)
      
      if (fetchError) {
        setError(fetchError.message)
      } else {
        setFamily(data)
      }
      
      setLoading(false)
    }

    fetchFamily()
  }, [familyId])

  return { family, loading, error }
}

export function useGuests(familyId: string | null) {
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGuests = async () => {
    if (!familyId) return
    
    setLoading(true)
    setError(null)
    
    const { data, error: fetchError } = await GuestService.getGuestsByFamily(familyId)
    
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setGuests(data || [])
    }
    
    setLoading(false)
  }

  const createGuest = async (guestData: GuestInsert) => {
    const { data, error: createError } = await GuestService.createGuest(guestData)
    
    if (createError) {
      setError(createError.message)
      return { success: false, error: createError.message }
    } else {
      await fetchGuests() // Refresh the list
      return { success: true, data }
    }
  }

  const updateGuest = async (guestId: string, updates: Partial<Guest>) => {
    const { data, error: updateError } = await GuestService.updateGuest(guestId, updates)
    
    if (updateError) {
      setError(updateError.message)
      return { success: false, error: updateError.message }
    } else {
      await fetchGuests() // Refresh the list
      return { success: true, data }
    }
  }

  const deleteGuest = async (guestId: string) => {
    const { error: deleteError } = await GuestService.deleteGuest(guestId)
    
    if (deleteError) {
      setError(deleteError.message)
      return { success: false, error: deleteError.message }
    } else {
      await fetchGuests() // Refresh the list
      return { success: true }
    }
  }

  const setFamilyHead = async (guestId: string) => {
    const { data, error: headError } = await GuestService.setFamilyHead(familyId!, guestId)
    
    if (headError) {
      setError(headError.message)
      return { success: false, error: headError.message }
    } else {
      await fetchGuests() // Refresh the list
      return { success: true, data }
    }
  }

  useEffect(() => {
    fetchGuests()
  }, [familyId])

  return {
    guests,
    loading,
    error,
    createGuest,
    updateGuest,
    deleteGuest,
    setFamilyHead,
    refreshGuests: fetchGuests
  }
}