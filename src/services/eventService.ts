import { supabase } from '@/lib/supabase'
import { Database, EventType } from '@/lib/database.types'

type Event = Database['public']['Tables']['events']['Row']
type EventInsert = Database['public']['Tables']['events']['Insert']
type EventUpdate = Database['public']['Tables']['events']['Update']
type UserEvent = Database['public']['Tables']['user_events']['Row']

export interface UserEventWithDetails extends UserEvent {
  events: Event
}

export interface EventWithStats extends Event {
  family_count: number
  guest_count: number
}

/**
 * Get all events for the current user
 */
export async function getUserEvents(): Promise<UserEventWithDetails[]> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }

  const { data, error } = await supabase
    .from('user_events')
    .select(`
      *,
      events (*)
    `)
    .eq('user_id', user.id)
    .order('is_primary', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching user events:', error)
    throw error
  }

  return data as UserEventWithDetails[]
}

/**
 * Get the user's primary (default) event
 */
export async function getPrimaryEvent(): Promise<Event | null> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }

  // First try to get the marked primary event
  const { data: primaryUserEvent, error: primaryError } = await supabase
    .from('user_events')
    .select(`
      *,
      events (*)
    `)
    .eq('user_id', user.id)
    .eq('is_primary', true)
    .single()

  if (primaryUserEvent && !primaryError) {
    return (primaryUserEvent as UserEventWithDetails).events
  }

  // If no primary event, get the first event
  const { data: firstUserEvent, error: firstError } = await supabase
    .from('user_events')
    .select(`
      *,
      events (*)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .single()

  if (firstError || !firstUserEvent) {
    return null
  }

  // Set it as primary
  await setPrimaryEvent((firstUserEvent as UserEventWithDetails).events.event_id)

  return (firstUserEvent as UserEventWithDetails).events
}

/**
 * Set an event as the user's primary event
 */
export async function setPrimaryEvent(eventId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }

  // First, unset all primary flags for this user
  const { error: unsetError } = await supabase
    .from('user_events')
    .update({ is_primary: false })
    .eq('user_id', user.id)

  if (unsetError) {
    console.error('Error unsetting primary events:', unsetError)
    throw unsetError
  }

  // Then set the new primary
  const { error: setError } = await supabase
    .from('user_events')
    .update({ is_primary: true })
    .eq('user_id', user.id)
    .eq('event_id', eventId)

  if (setError) {
    console.error('Error setting primary event:', setError)
    throw setError
  }
}

/**
 * Get a specific event by ID
 */
export async function getEvent(eventId: string): Promise<Event | null> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('event_id', eventId)
    .single()

  if (error) {
    console.error('Error fetching event:', error)
    throw error
  }

  return data
}

/**
 * Get event with statistics (family count, guest count)
 */
export async function getEventWithStats(eventId: string): Promise<EventWithStats | null> {
  const { data, error } = await supabase
    .from('v_user_events')
    .select('*')
    .eq('event_id', eventId)
    .single()

  if (error) {
    console.error('Error fetching event with stats:', error)
    return null
  }

  return data as unknown as EventWithStats
}

/**
 * Create a new event and associate it with the current user
 */
export async function createEvent(
  eventData: {
    event_name: string
    event_type: EventType
    event_date?: string
    venue_name?: string
    venue_address?: string
    max_capacity?: number
    description?: string
  },
  isPrimary: boolean = false
): Promise<Event> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }

  // Use the database function to create event and associate with user
  const { data, error } = await supabase.rpc('create_event_with_user', {
    p_user_id: user.id,
    p_event_name: eventData.event_name,
    p_event_type: eventData.event_type,
    p_event_date: eventData.event_date || null,
    p_venue_name: eventData.venue_name || null,
    p_venue_address: eventData.venue_address || null,
    p_max_capacity: eventData.max_capacity || 100,
    p_description: eventData.description || null,
    p_is_primary: isPrimary
  })

  if (error) {
    console.error('Error creating event:', error)
    throw error
  }

  // Fetch and return the created event
  const event = await getEvent(data)
  if (!event) {
    throw new Error('Failed to fetch created event')
  }

  return event
}

/**
 * Update an event
 */
export async function updateEvent(
  eventId: string,
  updates: EventUpdate
): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .update(updates)
    .eq('event_id', eventId)
    .select()
    .single()

  if (error) {
    console.error('Error updating event:', error)
    throw error
  }

  return data
}

/**
 * Delete an event (and all associated data via CASCADE)
 */
export async function deleteEvent(eventId: string): Promise<void> {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('event_id', eventId)

  if (error) {
    console.error('Error deleting event:', error)
    throw error
  }
}

/**
 * Check if user has any events
 */
export async function hasEvents(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return false
  }

  const { count, error } = await supabase
    .from('user_events')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if (error) {
    console.error('Error checking for events:', error)
    return false
  }

  return (count || 0) > 0
}

/**
 * Get event type display name
 */
export function getEventTypeDisplayName(eventType: EventType): string {
  const displayNames: Record<EventType, string> = {
    wedding: 'Wedding',
    birthday: 'Birthday',
    anniversary: 'Anniversary',
    corporate_event: 'Corporate Event',
    baby_shower: 'Baby Shower',
    engagement: 'Engagement',
    graduation: 'Graduation',
    retirement: 'Retirement',
    other: 'Other'
  }
  
  return displayNames[eventType] || eventType
}

/**
 * Get all available event types
 */
export function getEventTypes(): { value: EventType; label: string }[] {
  return [
    { value: 'wedding', label: 'Wedding' },
    { value: 'birthday', label: 'Birthday' },
    { value: 'anniversary', label: 'Anniversary' },
    { value: 'engagement', label: 'Engagement' },
    { value: 'baby_shower', label: 'Baby Shower' },
    { value: 'graduation', label: 'Graduation' },
    { value: 'corporate_event', label: 'Corporate Event' },
    { value: 'retirement', label: 'Retirement' },
    { value: 'other', label: 'Other' }
  ]
}
