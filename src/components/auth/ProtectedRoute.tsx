import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useEvent } from '@/contexts/EventContext'
import { EventSetup } from '@/components/events/EventSetup'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireEvent?: boolean // New prop to control event requirement
}

export function ProtectedRoute({ children, requireEvent = true }: ProtectedRouteProps) {
  const { user, loading: authLoading } = useAuth()
  const { currentEvent, userEvents, loading: eventLoading, refreshEvents } = useEvent()
  const location = useLocation()

  // Show loading while auth or events are loading
  if (authLoading || eventLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#1a1f2e]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#e05d38] mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // If event is required and user has no events, show EventSetup
  if (requireEvent && userEvents.length === 0) {
    return (
      <EventSetup 
        onComplete={async () => {
          await refreshEvents()
          // After creating first event, stay on current page
        }}
        showSkip={false} // Don't allow skipping for new users
      />
    )
  }

  // If event is required but no current event is selected (shouldn't happen, but safe check)
  if (requireEvent && !currentEvent && userEvents.length > 0) {
    return <Navigate to="/events" replace />
  }

  return <>{children}</>
}