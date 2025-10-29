export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      vendor_expenses: {
        Row: {
          expense_id: string
          wedding_id: string
          title: string
          contact_person: string
          contact_number: string
          amount: number
          status: 'pending' | 'paid' | 'cancelled'
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          expense_id?: string
          wedding_id: string
          title: string
          contact_person: string
          contact_number: string
          amount: number
          status?: 'pending' | 'paid' | 'cancelled'
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          expense_id?: string
          wedding_id?: string
          title?: string
          contact_person?: string
          contact_number?: string
          amount?: number
          status?: 'pending' | 'paid' | 'cancelled'
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      general_expenses: {
        Row: {
          expense_id: string
          wedding_id: string
          title: string
          amount: number
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          expense_id?: string
          wedding_id: string
          title: string
          amount: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          expense_id?: string
          wedding_id?: string
          title?: string
          amount?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      weddings: {
        Row: {
          wedding_id: string
          couple_name: string
          wedding_date: string
          venue_name: string | null
          venue_address: string | null
          max_capacity: number | null
          rsvp_deadline: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          wedding_id?: string
          couple_name: string
          wedding_date: string
          venue_name?: string | null
          venue_address?: string | null
          max_capacity?: number | null
          rsvp_deadline?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          wedding_id?: string
          couple_name?: string
          wedding_date?: string
          venue_name?: string | null
          venue_address?: string | null
          max_capacity?: number | null
          rsvp_deadline?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      families: {
        Row: {
          family_id: string
          wedding_id: string
          family_name: string
          primary_contact_email: string | null
          invitation_token: string | null
          seats_allocated: number
          invitation_sent_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          family_id?: string
          wedding_id: string
          family_name: string
          primary_contact_email?: string | null
          invitation_token?: string | null
          seats_allocated?: number
          invitation_sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          family_id?: string
          wedding_id?: string
          family_name?: string
          primary_contact_email?: string | null
          invitation_token?: string | null
          seats_allocated?: number
          invitation_sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      guests: {
        Row: {
          guest_id: string
          family_id: string
          first_name: string
          last_name: string
          email: string | null
          phone: string | null
          age_group: string
          is_family_head: boolean
          dietary_restrictions: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          guest_id?: string
          family_id: string
          first_name: string
          last_name: string
          email?: string | null
          phone?: string | null
          age_group: string
          is_family_head?: boolean
          dietary_restrictions?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          guest_id?: string
          family_id?: string
          first_name?: string
          last_name?: string
          email?: string | null
          phone?: string | null
          age_group?: string
          is_family_head?: boolean
          dietary_restrictions?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
      rsvps: {
        Row: {
          rsvp_id: string
          family_id: string
          submitted_at: string
          total_attending: number | null
          dietary_notes: string | null
          accessibility_needs: string | null
          additional_comments: string | null
          last_modified: string
        }
        Insert: {
          rsvp_id?: string
          family_id: string
          submitted_at?: string
          total_attending?: number | null
          dietary_notes?: string | null
          accessibility_needs?: string | null
          additional_comments?: string | null
          last_modified?: string
        }
        Update: {
          rsvp_id?: string
          family_id?: string
          submitted_at?: string
          total_attending?: number | null
          dietary_notes?: string | null
          accessibility_needs?: string | null
          additional_comments?: string | null
          last_modified?: string
        }
      }
      guest_responses: {
        Row: {
          response_id: string
          rsvp_id: string
          guest_id: string
          attending_status: string
          meal_preference: string | null
          created_at: string
        }
        Insert: {
          response_id?: string
          rsvp_id: string
          guest_id: string
          attending_status: string
          meal_preference?: string | null
          created_at?: string
        }
        Update: {
          response_id?: string
          rsvp_id?: string
          guest_id?: string
          attending_status?: string
          meal_preference?: string | null
          created_at?: string
        }
      }
      rsvp_history: {
        Row: {
          history_id: string
          rsvp_id: string
          changed_by: string | null
          change_type: string | null
          old_values: Json | null
          new_values: Json | null
          changed_at: string
        }
        Insert: {
          history_id?: string
          rsvp_id: string
          changed_by?: string | null
          change_type?: string | null
          old_values?: Json | null
          new_values?: Json | null
          changed_at?: string
        }
        Update: {
          history_id?: string
          rsvp_id?: string
          changed_by?: string | null
          change_type?: string | null
          old_values?: Json | null
          new_values?: Json | null
          changed_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      age_group: 'adult' | 'child' | 'infant'
      attending_status: 'yes' | 'no' | 'maybe'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}