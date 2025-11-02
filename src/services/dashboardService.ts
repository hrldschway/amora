import { supabase } from '@/lib/supabase'

export interface DashboardStats {
  totalInvitations: number
  confirmedRsvps: number
  pendingRsvps: number
  declinedRsvps: number
  totalGuests: number
  attendingGuests: number
  notAttendingGuests: number
  totalExpenses: number
  totalPaid: number
}

export const dashboardService = {
  async getDashboardStats(eventId?: string): Promise<DashboardStats> {
    try {
      // Get total families (invitations)
      let familiesQuery = supabase.from('families').select('family_id', { count: 'exact' })
      if (eventId) {
        familiesQuery = familiesQuery.eq('event_id', eventId)
      }
      const { count: totalInvitations } = await familiesQuery

      // Get RSVP statistics
      let rsvpsQuery = supabase
        .from('rsvps')
        .select('rsvp_id, total_attending, families!inner(event_id)', { count: 'exact' })
      
      if (eventId) {
        rsvpsQuery = rsvpsQuery.eq('families.event_id', eventId)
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
        .select('seats_allocated, event_id')
      
      if (eventId) {
        guestsQuery = guestsQuery.eq('event_id', eventId)
      }
      
      const { data: families } = await guestsQuery
      const totalGuests = families?.reduce((sum, family) => sum + (family.seats_allocated || 0), 0) || 0

      // Calculate not attending guests
      const notAttendingGuests = totalGuests - attendingGuests

      // Get total expenses and payments
      let vendorExpensesQuery = supabase
        .from('vendor_expenses')
        .select('expense_id, amount, event_id')
      
      if (eventId) {
        vendorExpensesQuery = vendorExpensesQuery.eq('event_id', eventId)
      }
      
      const { data: vendorExpenses } = await vendorExpensesQuery

      let generalExpensesQuery = supabase
        .from('general_expenses')
        .select('expense_id, amount, event_id')
      
      if (eventId) {
        generalExpensesQuery = generalExpensesQuery.eq('event_id', eventId)
      }
      
      const { data: generalExpenses } = await generalExpensesQuery

      // Get total payments from expense_payments table
      // For vendor expenses
      let vendorPaymentsQuery = supabase
        .from('expense_payments')
        .select('amount, expense_id')
        .eq('expense_type', 'vendor')
      
      const { data: vendorPayments } = await vendorPaymentsQuery

      // Filter vendor payments by event_id
      const vendorExpenseIds = vendorExpenses?.map(ve => ve.expense_id) || []
      const filteredVendorPayments = vendorPayments?.filter(p => vendorExpenseIds.includes(p.expense_id)) || []

      // For general expenses
      let generalPaymentsQuery = supabase
        .from('expense_payments')
        .select('amount, expense_id')
        .eq('expense_type', 'general')
      
      const { data: generalPayments } = await generalPaymentsQuery

      // Filter general payments by event_id
      const generalExpenseIds = generalExpenses?.map(ge => ge.expense_id) || []
      const filteredGeneralPayments = generalPayments?.filter(p => generalExpenseIds.includes(p.expense_id)) || []

      const totalVendorExpenses = vendorExpenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0
      const totalGeneralExpenses = generalExpenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0
      const totalVendorPayments = filteredVendorPayments.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0
      const totalGeneralPayments = filteredGeneralPayments.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0

      const totalExpenses = totalVendorExpenses + totalGeneralExpenses
      const totalPaid = totalVendorPayments + totalGeneralPayments

      return {
        totalInvitations: totalInvitations || 0,
        confirmedRsvps: confirmedRsvps || 0,
        pendingRsvps: Math.max(0, pendingRsvps),
        declinedRsvps,
        totalGuests,
        attendingGuests,
        notAttendingGuests: notAttendingGuests || 0,
        totalExpenses: totalExpenses || 0,
        totalPaid: totalPaid || 0
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      return {
        totalInvitations: 0,
        confirmedRsvps: 0,
        pendingRsvps: 0,
        declinedRsvps: 0,
        totalGuests: 0,
        attendingGuests: 0,
        notAttendingGuests: 0,
        totalExpenses: 0,
        totalPaid: 0
      }
    }
  },

  async getRecentRsvps(limit = 10, eventId?: string) {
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
            event_id
          )
        `)
        .order('submitted_at', { ascending: false })
        .limit(limit)

      if (eventId) {
        query = query.eq('families.event_id', eventId)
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