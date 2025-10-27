import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useDashboard } from '@/hooks/useDashboard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert } from '@/components/ui/Alert'

export function Dashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { stats, recentRsvps, loading, error, refresh } = useDashboard()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-serif font-semibold text-gray-900">
                Wedding E-Invitations
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user?.email}
              </span>
              <button
                onClick={() => signOut()}
                className="btn-outline text-sm"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center">
            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">
              Welcome to Your Wedding Dashboard
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Manage your wedding invitations and track RSVPs with ease
            </p>

            {/* Error Display */}
            {error && (
              <Alert variant="error" className="mb-6">
                {error}
                <button 
                  onClick={refresh}
                  className="ml-2 text-sm underline hover:no-underline"
                >
                  Try again
                </button>
              </Alert>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
              <div className="wedding-card text-center">
                {loading ? (
                  <div className="flex justify-center py-2">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-primary-600">{stats.totalInvitations}</div>
                )}
                <div className="text-sm text-gray-600">Total Invitations</div>
              </div>
              <div className="wedding-card text-center">
                {loading ? (
                  <div className="flex justify-center py-2">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-green-600">{stats.attendingGuests}</div>
                )}
                <div className="text-sm text-gray-600">Confirmed Attendees</div>
              </div>
              <div className="wedding-card text-center">
                {loading ? (
                  <div className="flex justify-center py-2">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-blue-600">{stats.confirmedRsvps}</div>
                )}
                <div className="text-sm text-gray-600">Responses Received</div>
              </div>
              <div className="wedding-card text-center">
                {loading ? (
                  <div className="flex justify-center py-2">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-yellow-600">{stats.pendingRsvps}</div>
                )}
                <div className="text-sm text-gray-600">Pending Responses</div>
              </div>
              <div className="wedding-card text-center">
                {loading ? (
                  <div className="flex justify-center py-2">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-gray-600">{stats.totalGuests}</div>
                )}
                <div className="text-sm text-gray-600">Total Capacity</div>
              </div>
            </div>

            {/* Attendance Summary */}
            {!loading && stats.totalGuests > 0 && (
              <div className="mb-8">
                <div className="wedding-card">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance Overview</h3>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Event Capacity</span>
                    <span className="text-sm font-medium">{stats.attendingGuests} / {stats.totalGuests} guests</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-green-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((stats.attendingGuests / stats.totalGuests) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {((stats.attendingGuests / stats.totalGuests) * 100).toFixed(1)}% of capacity confirmed
                  </p>
                </div>
              </div>
            )}

            {/* Recent RSVPs */}
            {recentRsvps.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-serif font-semibold text-gray-900 mb-4">Recent RSVPs</h3>
                <div className="wedding-card">
                  <div className="space-y-3">
                    {recentRsvps.slice(0, 5).map((rsvp) => (
                      <div key={rsvp.rsvp_id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                        <div>
                          <p className="font-medium text-gray-900">{rsvp.families.family_name}</p>
                          <p className="text-sm text-gray-600">
                            {rsvp.total_attending} guest{rsvp.total_attending !== 1 ? 's' : ''} attending
                          </p>
                          {rsvp.additional_comments && (
                            <p className="text-xs text-gray-500 italic">"{rsvp.additional_comments}"</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">
                            {new Date(rsvp.submitted_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-4">
              <p className="text-gray-600">
                Get started by managing your wedding details and guest list
              </p>
              <div className="flex justify-center space-x-4">
                <button 
                  onClick={() => navigate('/manage-guests')}
                  className="btn-primary"
                >
                  Manage Guests & Invitations
                </button>
                <button 
                  className="btn-outline"
                  onClick={() => {
                    // Navigate to reports for the first wedding (in a real app, let user select)
                    // For now, we'll add this functionality when we have a wedding selected
                  }}
                >
                  View Reports & Analytics
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}