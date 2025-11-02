import { supabase } from '@/lib/supabase'
import { EmailService } from '@/services/emailService'
import { format } from 'date-fns'

export interface InvitationData {
  wedding: any
  family: any
  guests: any[]
  maxGuests: number
  currentRsvp?: {
    attending_count: number
    message?: string
    dietary_requirements?: string
    responded_at: string
  }
}

export const invitationService = {
  async getInvitationByToken(token: string): Promise<InvitationData | null> {
    try {
      // Get family by invitation token
      const { data: family, error: familyError } = await supabase
        .from('families')
        .select(`
          *,
          event:events(*)
        `)
        .eq('invitation_token', token)
        .single()

      if (familyError || !family) {
        console.error('Family not found:', familyError)
        return null
      }

      // Get all guests in this family
      const { data: guests, error: guestsError } = await supabase
        .from('guests')
        .select('*')
        .eq('family_id', (family as any).family_id)
        .order('is_family_head', { ascending: false })

      if (guestsError) {
        console.error('Error fetching guests:', guestsError)
        return null
      }

      // Get current RSVP if exists
      const { data: rsvp } = await supabase
        .from('rsvps')
        .select('*')
        .eq('family_id', (family as any).family_id)
        .single()

      return {
        wedding: (family as any).event, // Now returns event data instead of wedding
        family: family,
        guests: guests || [],
        maxGuests: (family as any).seats_allocated || guests?.length || 0,
        currentRsvp: rsvp ? {
          attending_count: (rsvp as any).total_attending || 0,
          message: (rsvp as any).additional_comments || undefined,
          dietary_requirements: (rsvp as any).dietary_notes || undefined,
          responded_at: (rsvp as any).submitted_at
        } : undefined
      }
    } catch (error) {
      console.error('Error fetching invitation:', error)
      return null
    }
  },

  async submitRsvp(familyId: string, rsvpData: {
    attending_count: number
    message?: string
    dietary_requirements?: string
    guest_responses?: Array<{
      guest_id: string
      attending: boolean
      meal_preference?: string
    }>
  }) {
    try {
      // Get family data to retrieve event_id
      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .select('event_id')
        .eq('family_id', familyId)
        .single()

      if (familyError || !familyData) {
        throw new Error('Family not found')
      }

      // First check if an RSVP already exists
      const { data: existingRsvp } = await supabase
        .from('rsvps')
        .select('rsvp_id')
        .eq('family_id', familyId)
        .single()

      let data: any
      let error: any

      const rsvpPayload = {
        family_id: familyId,
        event_id: (familyData as any).event_id,
        total_attending: rsvpData.attending_count,
        additional_comments: rsvpData.message,
        dietary_notes: rsvpData.dietary_requirements,
        last_modified: new Date().toISOString()
      }

      if (existingRsvp) {
        // Update existing RSVP
        const result = await supabase
          .from('rsvps')
          // @ts-ignore - Supabase type inference issue with update
          .update(rsvpPayload)
          .eq('family_id', familyId)
          .select()
          .single()
        
        data = result.data
        error = result.error
      } else {
        // Create new RSVP
        const result = await supabase
          .from('rsvps')
          // @ts-ignore - Supabase type inference issue with insert
          .insert({
            ...rsvpPayload,
            submitted_at: new Date().toISOString()
          })
          .select()
          .single()
        
        data = result.data
        error = result.error
      }

      if (error) throw error

      // If there are guest responses, save them
      if (rsvpData.guest_responses && rsvpData.guest_responses.length > 0) {
        // First delete existing guest responses for this RSVP
        await supabase
          .from('guest_responses')
          .delete()
          .eq('rsvp_id', (data as any).rsvp_id)

        // Then insert new responses
        const { error: responseError } = await supabase
          .from('guest_responses')
          .insert(
            rsvpData.guest_responses.map(response => ({
              rsvp_id: (data as any).rsvp_id,
              guest_id: response.guest_id,
              attending_status: response.attending ? 'yes' : 'no',
              meal_preference: response.meal_preference
            })) as any
          )

        if (responseError) {
          console.error('Error saving guest responses:', responseError)
        }
      }

      // Send confirmation email
      try {
        const { data: familyData } = await supabase
          .from('families')
          .select(`
            *,
            event:events(*)
          `)
          .eq('family_id', familyId)
          .single()

        if (familyData && (familyData as any).primary_contact_email && (familyData as any).event) {
          const event = (familyData as any).event
          
          await EmailService.sendRsvpConfirmationEmail(
            (familyData as any).primary_contact_email,
            {
              familyName: (familyData as any).family_name,
              coupleName: event.event_name, // Use event_name instead of couple_name
              totalAttending: rsvpData.attending_count,
              weddingDate: format(new Date(event.event_date), 'MMMM d, yyyy'),
              venueName: event.venue_name || 'Our Event Venue',
              venueAddress: event.venue_address
            }
          )
        }
      } catch (emailError) {
        // Don't fail the RSVP submission if email fails
        console.error('Error sending confirmation email:', emailError)
      }

      return data
    } catch (error) {
      console.error('Error submitting RSVP:', error)
      throw error
    }
  }
}