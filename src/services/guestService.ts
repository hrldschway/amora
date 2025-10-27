import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/database.types'

type Guest = Database['public']['Tables']['guests']['Row']
type GuestInsert = Database['public']['Tables']['guests']['Insert']
type GuestUpdate = Database['public']['Tables']['guests']['Update']

export class GuestService {

  static async createGuest(guest: GuestInsert): Promise<{ data: Guest | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('guests')
        .insert(guest)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async createMultipleGuests(guests: GuestInsert[]): Promise<{ data: Guest[] | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('guests')
        .insert(guests)
        .select()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async getGuestsByFamily(familyId: string): Promise<{ data: Guest[] | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('guests')
        .select('*')
        .eq('family_id', familyId)
        .order('is_family_head', { ascending: false })
        .order('age_group', { ascending: false })
        .order('first_name', { ascending: true })

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async getGuestById(guestId: string): Promise<{ data: Guest | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('guests')
        .select('*')
        .eq('guest_id', guestId)
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async updateGuest(guestId: string, updates: GuestUpdate): Promise<{ data: Guest | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('guests')
        .update(updates)
        .eq('guest_id', guestId)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async deleteGuest(guestId: string): Promise<{ error: Error | null }> {
    try {
      const { error } = await supabase
        .from('guests')
        .delete()
        .eq('guest_id', guestId)

      return { error }
    } catch (error) {
      return { error: error as Error }
    }
  }

  static async setFamilyHead(familyId: string, guestId: string): Promise<{ data: Guest | null; error: Error | null }> {
    try {
      // First, remove family head status from all family members
      await supabase
        .from('guests')
        .update({ is_family_head: false })
        .eq('family_id', familyId)

      // Then set the new family head
      const { data, error } = await supabase
        .from('guests')
        .update({ is_family_head: true })
        .eq('guest_id', guestId)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async importGuestsFromCSV(familyId: string, csvData: any[]): Promise<{ data: Guest[] | null; error: Error | null }> {
    try {
      const guests: GuestInsert[] = csvData.map((row, index) => ({
        family_id: familyId,
        first_name: row.first_name,
        last_name: row.last_name,
        email: row.email || null,
        phone: row.phone || null,
        age_group: row.age_group || 'adult',
        is_family_head: index === 0, // First guest is family head by default
        dietary_restrictions: row.dietary_restrictions ? row.dietary_restrictions.split(',').map((r: string) => r.trim()) : []
      }))

      const { data, error } = await supabase
        .from('guests')
        .insert(guests)
        .select()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  // Auto-grouping logic based on last name and email domain
  static async autoGroupGuests(weddingId: string): Promise<{ data: any[] | null; error: Error | null }> {
    try {
      // Get all families and guests for the wedding
      const { data: families, error: familyError } = await supabase
        .from('families')
        .select(`
          *,
          guests (*)
        `)
        .eq('wedding_id', weddingId)

      if (familyError) throw familyError

      // Simple grouping logic - can be enhanced
      const suggestions = families?.map(family => {
        const guests = (family as any).guests
        const lastName = guests[0]?.last_name
        const emailDomains = guests.map((g: Guest) => g.email?.split('@')[1]).filter(Boolean)
        
        return {
          family_id: family.family_id,
          family_name: family.family_name,
          suggested_groups: guests.reduce((groups: any[], guest: Guest) => {
            const existingGroup = groups.find(g => 
              g.last_name === guest.last_name || 
              (guest.email && g.email_domains.includes(guest.email.split('@')[1]))
            )
            
            if (existingGroup) {
              existingGroup.guests.push(guest)
            } else {
              groups.push({
                last_name: guest.last_name,
                email_domains: guest.email ? [guest.email.split('@')[1]] : [],
                guests: [guest]
              })
            }
            return groups
          }, [])
        }
      })

      return { data: suggestions || [], error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }
}