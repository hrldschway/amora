import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/database.types'
import { generateInvitationToken } from '@/lib/utils'

type Family = Database['public']['Tables']['families']['Row']
type FamilyInsert = Database['public']['Tables']['families']['Insert']
type FamilyUpdate = Database['public']['Tables']['families']['Update']

export interface FamilyWithGuests extends Family {
  guests: Guest[]
}

type Guest = Database['public']['Tables']['guests']['Row']
type GuestInsert = Database['public']['Tables']['guests']['Insert']

export class FamilyService {

  static async createFamily(family: Omit<FamilyInsert, 'invitation_token'>): Promise<{ data: Family | null; error: Error | null }> {
    try {
      const familyData: FamilyInsert = {
        ...family,
        invitation_token: generateInvitationToken()
      }

      const { data, error } = await supabase
        .from('families')
        .insert(familyData)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async getFamiliesByWedding(weddingId: string): Promise<{ data: FamilyWithGuests[] | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('families')
        .select(`
          *,
          guests (*)
        `)
        .eq('wedding_id', weddingId)
        .order('family_name', { ascending: true })

      return { data: data as FamilyWithGuests[], error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async getFamilyById(familyId: string): Promise<{ data: FamilyWithGuests | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('families')
        .select(`
          *,
          guests (*)
        `)
        .eq('family_id', familyId)
        .single()

      return { data: data as FamilyWithGuests, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async getFamilyByToken(token: string): Promise<{ data: FamilyWithGuests | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('families')
        .select(`
          *,
          guests (*),
          weddings (*)
        `)
        .eq('invitation_token', token)
        .single()

      return { data: data as FamilyWithGuests, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async updateFamily(familyId: string, updates: FamilyUpdate): Promise<{ data: Family | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('families')
        .update(updates)
        .eq('family_id', familyId)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async deleteFamily(familyId: string): Promise<{ error: Error | null }> {
    try {
      const { error } = await supabase
        .from('families')
        .delete()
        .eq('family_id', familyId)

      return { error }
    } catch (error) {
      return { error: error as Error }
    }
  }

  static async regenerateInvitationToken(familyId: string): Promise<{ data: Family | null; error: Error | null }> {
    try {
      const newToken = generateInvitationToken()
      const { data, error } = await supabase
        .from('families')
        .update({ invitation_token: newToken })
        .eq('family_id', familyId)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async markInvitationSent(familyId: string): Promise<{ data: Family | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('families')
        .update({ invitation_sent_at: new Date().toISOString() } as any)
        .eq('family_id', familyId)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async importFamiliesFromCSV(weddingId: string, csvData: any[]): Promise<{ data: Family[] | null; error: Error | null }> {
    try {
      const families: FamilyInsert[] = csvData.map(row => ({
        wedding_id: weddingId,
        family_name: row.family_name || `${row.first_name} ${row.last_name} Family`,
        primary_contact_email: row.email,
        seats_allocated: parseInt(row.seats_allocated) || 2,
        invitation_token: generateInvitationToken()
      }))

      const { data, error } = await supabase
        .from('families')
        .insert(families)
        .select()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }
}