import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useDashboard } from '@/hooks/useDashboard'
import { useEvent } from '@/contexts/EventContext'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert } from '@/components/ui/Alert'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

export function Dashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { currentEvent } = useEvent()
  const { stats, recentRsvps, loading, error, refresh } = useDashboard(currentEvent?.event_id)

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            Dashboard
          </h2>
          <p className="text-gray-400">
            Welcome back! Here's an overview of your wedding planning progress
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-red-400">{error}</span>
              <button 
                onClick={refresh}
                className="ml-auto text-sm text-red-400 hover:text-red-300 underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
            {loading ? (
              <div className="flex justify-center py-2">
                <LoadingSpinner size="sm" />
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-[#e05d38] mb-1">{stats.totalInvitations}</div>
                <div className="text-sm text-gray-400">Total Invitations</div>
              </>
            )}
          </div>

          <div className="bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
            {loading ? (
              <div className="flex justify-center py-2">
                <LoadingSpinner size="sm" />
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-green-500 mb-1">{stats.attendingGuests}</div>
                <div className="text-sm text-gray-400">Attending Guests</div>
              </>
            )}
          </div>

          <div className="bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
            {loading ? (
              <div className="flex justify-center py-2">
                <LoadingSpinner size="sm" />
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-red-400 mb-1">{stats.notAttendingGuests || 0}</div>
                <div className="text-sm text-gray-400">Not Attending</div>
              </>
            )}
          </div>

          <div className="bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
            {loading ? (
              <div className="flex justify-center py-2">
                <LoadingSpinner size="sm" />
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-yellow-500 mb-1">{stats.pendingRsvps}</div>
                <div className="text-sm text-gray-400">Pending Responses</div>
              </>
            )}
          </div>

          <div className="bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
            {loading ? (
              <div className="flex justify-center py-2">
                <LoadingSpinner size="sm" />
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-gray-300 mb-1">{stats.totalGuests}</div>
                <div className="text-sm text-gray-400">Total Capacity</div>
              </>
            )}
          </div>
        </div>

        {/* Attendance Overview & Budget Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Attendance Overview */}
          {!loading && stats.totalGuests > 0 && (
            <div className="bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">Attendance Overview</h3>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Event Capacity</span>
                <span className="text-sm font-medium text-white">{stats.attendingGuests} / {stats.totalGuests} guests</span>
              </div>
              <div className="w-full bg-[#1a1f2e] rounded-full h-3 mb-2">
                <div 
                  className="bg-[#e05d38] h-3 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((stats.attendingGuests / stats.totalGuests) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500">
                {((stats.attendingGuests / stats.totalGuests) * 100).toFixed(1)}% of capacity confirmed
              </p>
            </div>
          )}

          {/* Budget Progress - Circular Chart */}
          {!loading && stats.totalExpenses > 0 && (
            <div className="bg-[#252b3b] rounded-lg p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">Budget Progress</h3>
              <div className="flex items-center justify-between gap-6">
                {/* Circular Progress */}
                <div className="relative w-32 h-32 flex-shrink-0">
                  <svg className="transform -rotate-90 w-32 h-32">
                    {/* Background circle */}
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#1a1f2e"
                      strokeWidth="12"
                      fill="none"
                    />
                    {/* Progress circle */}
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#e05d38"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${2 * Math.PI * 56 * (1 - Math.min(stats.totalPaid / stats.totalExpenses, 1))}`}
                      strokeLinecap="round"
                      className="transition-all duration-500"
                    />
                  </svg>
                  {/* Percentage in center */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {stats.totalExpenses > 0 ? Math.round((stats.totalPaid / stats.totalExpenses) * 100) : 0}%
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-400">Total Expense Amount</span>
                      <span className="text-sm font-medium text-white">
                        ₱{stats.totalExpenses.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-400">Total Payment Amount</span>
                      <span className="text-sm font-medium text-green-400">
                        ₱{stats.totalPaid.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Total Payable Amount</span>
                      <span className="text-sm font-medium text-[#e05d38]">
                        ₱{Math.max(0, stats.totalExpenses - stats.totalPaid).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recent RSVPs */}
        {recentRsvps.length > 0 && (
          <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
            <div className="p-6 border-b border-gray-700/50">
              <h3 className="text-lg font-semibold text-white">Recent RSVPs</h3>
            </div>
            <div className="divide-y divide-gray-700/50">
              {recentRsvps.slice(0, 5).map((rsvp) => (
                <div key={rsvp.rsvp_id} className="p-6 hover:bg-[#2a303e] transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-white mb-1">{rsvp.families.family_name}</p>
                      <p className="text-sm text-gray-400">
                        {rsvp.total_attending} guest{rsvp.total_attending !== 1 ? 's' : ''} attending
                      </p>
                      {rsvp.additional_comments && (
                        <p className="text-xs text-gray-500 italic mt-2">"{rsvp.additional_comments}"</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {new Date(rsvp.submitted_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && recentRsvps.length === 0 && (
          <div className="bg-[#252b3b] rounded-lg p-12 border border-gray-700/50 text-center">
            <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-medium text-white mb-2">No RSVPs yet</h3>
            <p className="text-gray-400 mb-6">Start by managing your guest list and sending invitations</p>
            <button 
              onClick={() => navigate('/manage-guests')}
              className="px-6 py-2 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors"
            >
              Manage Guests
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}