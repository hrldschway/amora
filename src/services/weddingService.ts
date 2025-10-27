import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/database.types'

type Wedding = Database['public']['Tables']['weddings']['Row']
type WeddingInsert = Database['public']['Tables']['weddings']['Insert']
type WeddingUpdate = Database['public']['Tables']['weddings']['Update']

export class WeddingService {
  
  static async createWedding(wedding: WeddingInsert): Promise<{ data: Wedding | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('weddings')
        .insert(wedding)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async getWeddingsByUser(): Promise<{ data: Wedding[] | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('weddings')
        .select('*')
        .order('created_at', { ascending: false })

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async getWeddingById(weddingId: string): Promise<{ data: Wedding | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('weddings')
        .select('*')
        .eq('wedding_id', weddingId)
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async updateWedding(weddingId: string, updates: WeddingUpdate): Promise<{ data: Wedding | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('weddings')
        .update(updates)
        .eq('wedding_id', weddingId)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  static async deleteWedding(weddingId: string): Promise<{ error: Error | null }> {
    try {
      const { error } = await supabase
        .from('weddings')
        .delete()
        .eq('wedding_id', weddingId)

      return { error }
    } catch (error) {
      return { error: error as Error }
    }
  }

  static async getWeddingStats(weddingId: string) {
    try {
      const { data, error } = await supabase
        .rpc('get_wedding_rsvp_stats', { wedding_id: weddingId })

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }
}