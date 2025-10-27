import { supabase } from '@/lib/supabase'

export interface DashboardStats {
  totalInvitations: number
  confirmedRsvps: number
  pendingRsvps: number
  declinedRsvps: number
  totalGuests: number
  attendingGuests: number
}

export const dashboardService = {
  async getDashboardStats(weddingId?: string): Promise<DashboardStats> {
    try {
      // Get total families (invitations)
      let familiesQuery = supabase.from('families').select('family_id', { count: 'exact' })
      if (weddingId) {
        familiesQuery = familiesQuery.eq('wedding_id', weddingId)
      }
      const { count: totalInvitations } = await familiesQuery

      // Get RSVP statistics
      let rsvpsQuery = supabase
        .from('rsvps')
        .select('rsvp_id, total_attending, families!inner(wedding_id)', { count: 'exact' })
      
      if (weddingId) {
        rsvpsQuery = rsvpsQuery.eq('families.wedding_id', weddingId)
      }
      
      const { data: rsvps, count: confirmedRsvps } = await rsvpsQuery

      // Calculate attending guests
      const attendingGuests = rsvps?.reduce((sum, rsvp) => sum + (rsvp.total_attending || 0), 0) || 0

      // Calculate pending RSVPs (families without RSVPs)
      const pendingRsvps = (totalInvitations || 0) - (confirmedRsvps || 0)

      // For now, we don't have declined RSVPs (would need to track families that explicitly declined)
      const declinedRsvps = 0

      // Get total guests capacity
      let guestsQuery = supabase
        .from('families')
        .select('seats_allocated, wedding_id')
      
      if (weddingId) {
        guestsQuery = guestsQuery.eq('wedding_id', weddingId)
      }
      
      const { data: families } = await guestsQuery
      const totalGuests = families?.reduce((sum, family) => sum + (family.seats_allocated || 0), 0) || 0

      return {
        totalInvitations: totalInvitations || 0,
        confirmedRsvps: confirmedRsvps || 0,
        pendingRsvps: Math.max(0, pendingRsvps),
        declinedRsvps,
        totalGuests,
        attendingGuests
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      return {
        totalInvitations: 0,
        confirmedRsvps: 0,
        pendingRsvps: 0,
        declinedRsvps: 0,
        totalGuests: 0,
        attendingGuests: 0
      }
    }
  },

  async getRecentRsvps(limit = 10, weddingId?: string) {
    try {
      let query = supabase
        .from('rsvps')
        .select(`
          rsvp_id,
          submitted_at,
          total_attending,
          additional_comments,
          families!inner(
            family_name,
            wedding_id
          )
        `)
        .order('submitted_at', { ascending: false })
        .limit(limit)

      if (weddingId) {
        query = query.eq('families.wedding_id', weddingId)
      }

      const { data, error } = await query

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching recent RSVPs:', error)
      return []
    }
  }
}