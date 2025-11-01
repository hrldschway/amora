import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Database } from '@/lib/database.types'
import { 
  getUserEvents, 
  getPrimaryEvent, 
  setPrimaryEvent as setUserPrimaryEvent,
  UserEventWithDetails 
} from '@/services/eventService'
import { useAuth } from './AuthContext'

type Event = Database['public']['Tables']['events']['Row']

interface EventContextType {
  currentEvent: Event | null
  userEvents: UserEventWithDetails[]
  loading: boolean
  error: string | null
  switchEvent: (eventId: string) => Promise<void>
  refreshEvents: () => Promise<void>
  hasMultipleEvents: boolean
}

const EventContext = createContext<EventContextType | undefined>(undefined)

export function EventProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null)
  const [userEvents, setUserEvents] = useState<UserEventWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadEvents = async () => {
    if (!user) {
      setCurrentEvent(null)
      setUserEvents([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Load all user events
      const events = await getUserEvents()
      setUserEvents(events)

      // Only load primary event if user has events
      if (events.length > 0) {
        const primary = await getPrimaryEvent()
        setCurrentEvent(primary)
      } else {
        // User has no events - they need to create one
        setCurrentEvent(null)
      }

    } catch (err) {
      console.error('Error loading events:', err)
      setError(err instanceof Error ? err.message : 'Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [user])

  const switchEvent = async (eventId: string) => {
    try {
      setLoading(true)
      setError(null)

      // Set as primary event
      await setUserPrimaryEvent(eventId)

      // Update current event
      const eventToSwitch = userEvents.find(ue => ue.event_id === eventId)
      if (eventToSwitch) {
        setCurrentEvent(eventToSwitch.events)
        
        // Update is_primary flag in local state
        setUserEvents(prev => prev.map(ue => ({
          ...ue,
          is_primary: ue.event_id === eventId
        })))
      }

    } catch (err) {
      console.error('Error switching event:', err)
      setError(err instanceof Error ? err.message : 'Failed to switch event')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const refreshEvents = async () => {
    await loadEvents()
  }

  const value: EventContextType = {
    currentEvent,
    userEvents,
    loading,
    error,
    switchEvent,
    refreshEvents,
    hasMultipleEvents: userEvents.length > 1
  }

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>
}

export function useEvent() {
  const context = useContext(EventContext)
  if (context === undefined) {
    throw new Error('useEvent must be used within an EventProvider')
  }
  return context
}
