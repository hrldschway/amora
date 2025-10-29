import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEvent } from '@/contexts/EventContext'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { EventSelector } from '@/components/events/EventSelector'
import { EventSetup } from '@/components/events/EventSetup'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export function EventsPage() {
  const navigate = useNavigate()
  const { currentEvent, userEvents, loading, refreshEvents } = useEvent()
  const [showCreateEvent, setShowCreateEvent] = useState(false)

  const handleEventCreated = async () => {
    await refreshEvents()
    setShowCreateEvent(false)
  }

  if (showCreateEvent) {
    return (
      <EventSetup 
        onComplete={handleEventCreated}
        showSkip={true}
        onSkip={() => setShowCreateEvent(false)}
      />
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              My Events
            </h2>
            <p className="text-gray-400">
              {userEvents.length === 0 
                ? 'Create your first event to get started'
                : `Manage your ${userEvents.length} event${userEvents.length !== 1 ? 's' : ''}`
              }
            </p>
          </div>
          
          <Button
            onClick={() => setShowCreateEvent(true)}
            className="flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Event
          </Button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-12">
            <LoadingSpinner />
          </div>
        )}

        {/* Event Selector */}
        {!loading && <EventSelector />}

        {/* Current Event Info */}
        {!loading && currentEvent && userEvents.length > 0 && (
          <div className="mt-8 bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">
                  Currently Managing: {currentEvent.event_name}
                </h3>
                <p className="text-sm text-gray-400">
                  All data in the dashboard and other pages will show information for this event
                </p>
              </div>
              <Button
                onClick={() => navigate('/dashboard')}
                variant="outline"
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
