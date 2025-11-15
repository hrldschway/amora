import { supabase } from '@/lib/supabase'

export interface UserProfile {
  user_id: string
  email: string
  name?: string
  created_at: string
  role?: string
  event_role?: string
  events?: Array<{
    event_id: string
    event_name: string
    role: string
  }>
}

export interface InviteUserData {
  email: string
  eventId: string
  role: string
}

/**
 * Fetch users for a specific event
 */
export async function fetchUsersForEvent(eventId: string): Promise<{ data: UserProfile[] | null; error: any }> {
  try {
    // Use the database function to securely fetch user details
    const { data, error } = await supabase
      .rpc('get_event_users', { event_id_param: eventId }) as { data: any[] | null; error: any }

    if (error) {
      console.error('Error fetching users:', error)
      return { data: null, error }
    }

    // Map to UserProfile format
    const userProfiles: UserProfile[] = (data || []).map((user: any) => ({
      user_id: user.user_id,
      email: user.email,
      name: user.name,
      created_at: user.created_at,
      event_role: user.role || 'member'
    }))

    return { data: userProfiles, error: null }
  } catch (error) {
    console.error('Unexpected error fetching users:', error)
    return { data: null, error }
  }
}

/**
 * Invite a user to an event via email
 */
export async function inviteUser(inviteData: InviteUserData): Promise<{ data: any; error: any }> {
  try {
    const { email, eventId, role } = inviteData

    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return { data: null, error: 'You must be logged in to invite users' }
    }

    // Check if user is already part of this event
    const { data: existingUserEvent } = await supabase
      .from('user_events')
      .select('user_id')
      .eq('event_id', eventId)
      .limit(1)
      .maybeSingle()

    // For now, we'll check if there's an existing invitation
    const { data: existingInvitation } = await supabase
      .from('pending_invitations')
      .select('invitation_id, status')
      .eq('email', email.toLowerCase())
      .eq('event_id', eventId)
      .eq('status', 'pending')
      .maybeSingle()

    if (existingInvitation) {
      return { data: null, error: 'An invitation has already been sent to this email for this event' }
    }

    // Generate a unique invitation token
    const invitationToken = `inv_${eventId.substring(0, 8)}_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`

    // Create the invitation record
    const { data: invitation, error: insertError } = await supabase
      .from('pending_invitations')
      .insert({
        event_id: eventId,
        email: email.toLowerCase(),
        role: role,
        invited_by: user.id,
        invitation_token: invitationToken,
        status: 'pending'
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error creating invitation:', insertError)
      return { data: null, error: 'Failed to create invitation. Please try again.' }
    }

    // In a production app, you would send an email here with the signup link
    // For now, we return success with instructions
    const signupLink = `${window.location.origin}/signup?invitation=${invitationToken}`

    return { 
      data: { 
        invitation,
        signupLink,
        message: `Invitation created successfully! Share this link with ${email}: ${signupLink}`
      }, 
      error: null 
    }
  } catch (error) {
    console.error('Error inviting user:', error)
    return { data: null, error: 'Failed to create invitation. Please try again.' }
  }
}

/**
 * Remove user from an event
 */
export async function removeUserFromEvent(userId: string, eventId: string): Promise<{ error: any }> {
  try {
    const { error } = await supabase
      .from('user_events')
      .delete()
      .eq('user_id', userId)
      .eq('event_id', eventId)

    return { error }
  } catch (error) {
    console.error('Error removing user from event:', error)
    return { error }
  }
}

/**
 * Update user role for an event
 */
export async function updateUserRole(userId: string, eventId: string, role: string): Promise<{ error: any }> {
  try {
    const { error } = await supabase
      .from('user_events')
      .update({ role })
      .eq('user_id', userId)
      .eq('event_id', eventId)

    return { error }
  } catch (error) {
    console.error('Error updating user role:', error)
    return { error }
  }
}
