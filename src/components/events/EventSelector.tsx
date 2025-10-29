import { useEvent } from '@/contexts/EventContext'
import { getEventTypeDisplayName } from '@/services/eventService'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert } from '@/components/ui/Alert'

export function EventSelector() {
  const { userEvents, currentEvent, switchEvent, loading, error } = useEvent()

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="error" className="m-4">
        {error}
      </Alert>
    )
  }

  if (userEvents.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-md mx-auto">
          <svg 
            className="w-16 h-16 text-gray-600 mx-auto mb-4" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" 
            />
          </svg>
          <h3 className="text-xl font-semibold text-white mb-2">No Events Found</h3>
          <p className="text-gray-400 mb-6">
            You haven't created any events yet. Get started by creating your first event.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Select an Event</h2>
        <p className="text-gray-400">
          Choose which event you'd like to manage
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userEvents.map((userEvent) => {
          const event = userEvent.events
          const isActive = currentEvent?.event_id === event.event_id

          return (
            <Card
              key={event.event_id}
              className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
                isActive 
                  ? 'border-[#e05d38] border-2 shadow-lg shadow-[#e05d38]/20' 
                  : 'border-gray-700/50 hover:border-gray-600'
              }`}
              onClick={() => !isActive && switchEvent(event.event_id)}
            >
              <div className="p-6">
                {/* Event Type Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isActive 
                      ? 'bg-[#e05d38]/20 text-[#e05d38]' 
                      : 'bg-gray-700/50 text-gray-300'
                  }`}>
                    {getEventTypeDisplayName(event.event_type)}
                  </span>
                  {userEvent.is_primary && (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400">
                      Primary
                    </span>
                  )}
                </div>

                {/* Event Name */}
                <h3 className="text-xl font-bold text-white mb-2 truncate">
                  {event.event_name}
                </h3>

                {/* Event Date */}
                {event.event_date && (
                  <div className="flex items-center gap-2 text-gray-400 text-sm mb-3">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{new Date(event.event_date).toLocaleDateString()}</span>
                  </div>
                )}

                {/* Venue */}
                {event.venue_name && (
                  <div className="flex items-center gap-2 text-gray-400 text-sm mb-4">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="truncate">{event.venue_name}</span>
                  </div>
                )}

                {/* Stats */}
                <div className="flex gap-4 pt-4 border-t border-gray-700/50">
                  <div className="flex-1">
                    <div className="text-2xl font-bold text-white">
                      {(userEvent as any).family_count || 0}
                    </div>
                    <div className="text-xs text-gray-500">Families</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-2xl font-bold text-white">
                      {(userEvent as any).guest_count || 0}
                    </div>
                    <div className="text-xs text-gray-500">Guests</div>
                  </div>
                  {event.max_capacity && (
                    <div className="flex-1">
                      <div className="text-2xl font-bold text-white">
                        {event.max_capacity}
                      </div>
                      <div className="text-xs text-gray-500">Capacity</div>
                    </div>
                  )}
                </div>

                {/* Active Indicator */}
                {isActive && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-[#e05d38] text-sm font-medium">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Currently Active
                  </div>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      {/* Help Text */}
      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500">
          Click on an event card to switch to that event
        </p>
      </div>
    </div>
  )
}
