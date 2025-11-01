export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      events: {
        Row: {
          created_at: string | null
          description: string | null
          event_date: string | null
          event_id: string
          event_name: string
          event_type: Database["public"]["Enums"]["event_type"]
          max_capacity: number | null
          rsvp_deadline: string | null
          updated_at: string | null
          venue_address: string | null
          venue_name: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          event_date?: string | null
          event_id?: string
          event_name: string
          event_type: Database["public"]["Enums"]["event_type"]
          max_capacity?: number | null
          rsvp_deadline?: string | null
          updated_at?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          event_date?: string | null
          event_id?: string
          event_name?: string
          event_type?: Database["public"]["Enums"]["event_type"]
          max_capacity?: number | null
          rsvp_deadline?: string | null
          updated_at?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Relationships: []
      }
      families: {
        Row: {
          created_at: string | null
          event_id: string
          family_id: string
          family_name: string
          invitation_sent_at: string | null
          invitation_token: string | null
          primary_contact_email: string | null
          seats_allocated: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          event_id: string
          family_id?: string
          family_name: string
          invitation_sent_at?: string | null
          invitation_token?: string | null
          primary_contact_email?: string | null
          seats_allocated?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          event_id?: string
          family_id?: string
          family_name?: string
          invitation_sent_at?: string | null
          invitation_token?: string | null
          primary_contact_email?: string | null
          seats_allocated?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "families_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "families_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
        ]
      }
      general_expenses: {
        Row: {
          amount: number
          created_at: string | null
          event_id: string
          expense_id: string
          notes: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          event_id: string
          expense_id?: string
          notes?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          event_id?: string
          expense_id?: string
          notes?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "general_expenses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "general_expenses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
        ]
      }
      guest_responses: {
        Row: {
          attending_status: Database["public"]["Enums"]["attending_status_type"]
          created_at: string | null
          event_id: string
          guest_id: string
          meal_preference: string | null
          response_id: string
          rsvp_id: string
        }
        Insert: {
          attending_status: Database["public"]["Enums"]["attending_status_type"]
          created_at?: string | null
          event_id: string
          guest_id: string
          meal_preference?: string | null
          response_id?: string
          rsvp_id: string
        }
        Update: {
          attending_status?: Database["public"]["Enums"]["attending_status_type"]
          created_at?: string | null
          event_id?: string
          guest_id?: string
          meal_preference?: string | null
          response_id?: string
          rsvp_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_responses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "guest_responses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "guest_responses_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["guest_id"]
          },
          {
            foreignKeyName: "guest_responses_rsvp_id_fkey"
            columns: ["rsvp_id"]
            isOneToOne: false
            referencedRelation: "rsvps"
            referencedColumns: ["rsvp_id"]
          },
        ]
      }
      guests: {
        Row: {
          age_group: Database["public"]["Enums"]["age_group_type"] | null
          created_at: string | null
          dietary_restrictions: string[] | null
          email: string | null
          event_id: string
          family_id: string
          first_name: string
          guest_id: string
          is_family_head: boolean | null
          last_name: string
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          age_group?: Database["public"]["Enums"]["age_group_type"] | null
          created_at?: string | null
          dietary_restrictions?: string[] | null
          email?: string | null
          event_id: string
          family_id: string
          first_name: string
          guest_id?: string
          is_family_head?: boolean | null
          last_name: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          age_group?: Database["public"]["Enums"]["age_group_type"] | null
          created_at?: string | null
          dietary_restrictions?: string[] | null
          email?: string | null
          event_id?: string
          family_id?: string
          first_name?: string
          guest_id?: string
          is_family_head?: boolean | null
          last_name?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "guests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "guests_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["family_id"]
          },
          {
            foreignKeyName: "guests_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "v_family_guest_count"
            referencedColumns: ["family_id"]
          },
        ]
      }
      rsvp_history: {
        Row: {
          change_type: string | null
          changed_at: string | null
          changed_by: string | null
          event_id: string
          history_id: string
          new_values: Json | null
          old_values: Json | null
          rsvp_id: string
        }
        Insert: {
          change_type?: string | null
          changed_at?: string | null
          changed_by?: string | null
          event_id: string
          history_id?: string
          new_values?: Json | null
          old_values?: Json | null
          rsvp_id: string
        }
        Update: {
          change_type?: string | null
          changed_at?: string | null
          changed_by?: string | null
          event_id?: string
          history_id?: string
          new_values?: Json | null
          old_values?: Json | null
          rsvp_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rsvp_history_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "rsvp_history_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "rsvp_history_rsvp_id_fkey"
            columns: ["rsvp_id"]
            isOneToOne: false
            referencedRelation: "rsvps"
            referencedColumns: ["rsvp_id"]
          },
        ]
      }
      rsvps: {
        Row: {
          accessibility_needs: string | null
          additional_comments: string | null
          dietary_notes: string | null
          event_id: string
          family_id: string
          last_modified: string | null
          rsvp_id: string
          submitted_at: string | null
          total_attending: number | null
        }
        Insert: {
          accessibility_needs?: string | null
          additional_comments?: string | null
          dietary_notes?: string | null
          event_id: string
          family_id: string
          last_modified?: string | null
          rsvp_id?: string
          submitted_at?: string | null
          total_attending?: number | null
        }
        Update: {
          accessibility_needs?: string | null
          additional_comments?: string | null
          dietary_notes?: string | null
          event_id?: string
          family_id?: string
          last_modified?: string | null
          rsvp_id?: string
          submitted_at?: string | null
          total_attending?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "rsvps_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["family_id"]
          },
          {
            foreignKeyName: "rsvps_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "v_family_guest_count"
            referencedColumns: ["family_id"]
          },
        ]
      }
      user_events: {
        Row: {
          created_at: string | null
          event_id: string
          is_primary: boolean | null
          role: string | null
          updated_at: string | null
          user_event_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          event_id: string
          is_primary?: boolean | null
          role?: string | null
          updated_at?: string | null
          user_event_id?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_id?: string
          is_primary?: boolean | null
          role?: string | null
          updated_at?: string | null
          user_event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "user_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
        ]
      }
      vendor_expenses: {
        Row: {
          amount: number
          contact_number: string
          contact_person: string
          created_at: string | null
          event_id: string
          expense_id: string
          notes: string | null
          status: Database["public"]["Enums"]["vendor_expense_status"]
          title: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          contact_number: string
          contact_person: string
          created_at?: string | null
          event_id: string
          expense_id?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["vendor_expense_status"]
          title: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          contact_number?: string
          contact_person?: string
          created_at?: string | null
          event_id?: string
          expense_id?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["vendor_expense_status"]
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendor_expenses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "vendor_expenses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
        ]
      }
    }
    Views: {
      v_family_guest_count: {
        Row: {
          adult_count: number | null
          child_count: number | null
          event_id: string | null
          family_id: string | null
          family_name: string | null
          infant_count: number | null
          seats_allocated: number | null
          total_guests: number | null
        }
        Relationships: [
          {
            foreignKeyName: "families_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "families_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "v_rsvp_summary"
            referencedColumns: ["event_id"]
          },
        ]
      }
      v_rsvp_summary: {
        Row: {
          event_id: string | null
          event_name: string | null
          event_type: Database["public"]["Enums"]["event_type"] | null
          families_responded: number | null
          total_attending: number | null
          total_families: number | null
          total_guests_invited: number | null
          total_seats_allocated: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      create_event_with_user: {
        Args: {
          p_description?: string
          p_event_date?: string
          p_event_name: string
          p_event_type: Database["public"]["Enums"]["event_type"]
          p_is_primary?: boolean
          p_max_capacity?: number
          p_user_id: string
          p_venue_address?: string
          p_venue_name?: string
        }
        Returns: string
      }
    }
    Enums: {
      age_group_type: "adult" | "child" | "infant"
      attending_status_type: "yes" | "no" | "maybe"
      event_type:
        | "wedding"
        | "birthday"
        | "anniversary"
        | "corporate_event"
        | "baby_shower"
        | "engagement"
        | "graduation"
        | "retirement"
        | "other"
      vendor_expense_status:
        | "not_started"
        | "in_progress"
        | "completed"
        | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      age_group_type: ["adult", "child", "infant"],
      attending_status_type: ["yes", "no", "maybe"],
      event_type: [
        "wedding",
        "birthday",
        "anniversary",
        "corporate_event",
        "baby_shower",
        "engagement",
        "graduation",
        "retirement",
        "other",
      ],
      vendor_expense_status: [
        "not_started",
        "in_progress",
        "completed",
        "cancelled",
      ],
    },
  },
} as const

