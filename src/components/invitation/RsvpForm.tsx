import { useState, useEffect } from 'react'
import { invitationService, type InvitationData } from '@/services/invitationService'

interface RsvpFormProps {
  invitation: InvitationData
  onClose: () => void
  onSubmit: () => void
}

export function RsvpForm({ invitation, onClose, onSubmit }: RsvpFormProps) {
  const { family, guests, maxGuests, currentRsvp } = invitation
  
  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])
  
  const [attendingCount, setAttendingCount] = useState(
    currentRsvp?.attending_count || 0
  )
  const [message, setMessage] = useState(currentRsvp?.message || '')
  const [guestResponses, setGuestResponses] = useState(
    guests.map(guest => ({
      guest_id: guest.guest_id,
      attending: currentRsvp?.attending_count ? 
        (currentRsvp.attending_count > 0) : false,
      meal_preference: '',
    }))
  )
  const [loading, setLoading] = useState(false)
  const [loadingNotAttending, setLoadingNotAttending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGuestToggle = (guestId: string, attending: boolean) => {
    setGuestResponses(prev => 
      prev.map(response => 
        response.guest_id === guestId 
          ? { ...response, attending }
          : response
      )
    )
    
    // Update attending count based on individual selections
    const newAttendingCount = guestResponses.filter(r => 
      r.guest_id === guestId ? attending : r.attending
    ).length
    setAttendingCount(newAttendingCount)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (attendingCount > maxGuests) {
      setError(`Cannot exceed ${maxGuests} guests`)
      return
    }

    try {
      setLoading(true)
      setError(null)

      await invitationService.submitRsvp(family.family_id, {
        attending_count: attendingCount,
        message: message.trim() || undefined,
        guest_responses: guestResponses,
      })

      onSubmit()
    } catch (err) {
      setError('Failed to submit RSVP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleNotAttending = async () => {
    try {
      setLoadingNotAttending(true)
      setError(null)

      // Set all guests to not attending
      const notAttendingResponses = guestResponses.map(response => ({
        ...response,
        attending: false
      }))

      await invitationService.submitRsvp(family.family_id, {
        attending_count: 0,
        message: message.trim() || undefined,
        guest_responses: notAttendingResponses,
      })

      onSubmit()
    } catch (err) {
      setError('Failed to submit RSVP. Please try again.')
    } finally {
      setLoadingNotAttending(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 backdrop-blur-sm overflow-hidden">
      <div className="w-full max-w-2xl h-auto max-h-[90vh] bg-[#252b3b] rounded-2xl border border-gray-700/50 shadow-2xl flex flex-col overflow-hidden">
        {/* Fixed Header */}
        <div className="flex items-center justify-between p-6 md:p-8 border-b border-gray-700/50 flex-shrink-0">
          <h2 className="text-2xl md:text-3xl font-serif text-white" style={{ fontFamily: 'Playfair Display, serif' }}>
            RSVP Response
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
          <div className="p-6 md:p-8 space-y-6">
            {error && (
              <div className="mb-4 bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="text-red-400">{error}</span>
                </div>
              </div>
            )}
            {/* Individual Guest Responses */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Who will be attending?
              </h3>
              <div className="space-y-3">
                {guests.map((guest) => {
                  const response = guestResponses.find(r => r.guest_id === guest.guest_id)
                  return (
                    <div
                      key={guest.guest_id}
                      className="flex items-center justify-between p-4 bg-[#1a1f2e] border border-gray-700/50 rounded-lg hover:border-[#e05d38]/50 transition-colors"
                    >
                      <div className="flex items-center">
                        <span className="font-medium text-white">
                          {guest.first_name} {guest.last_name}
                        </span>
                        {guest.is_family_head && (
                          <span className="ml-2 text-xs bg-[#e05d38]/20 text-[#e05d38] px-2 py-1 rounded">
                            Primary Contact
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name={`guest-${guest.guest_id}`}
                            checked={response?.attending === true}
                            onChange={() => handleGuestToggle(guest.guest_id, true)}
                            className="mr-2 text-[#e05d38] focus:ring-[#e05d38] bg-[#1a1f2e] border-gray-600"
                          />
                          <span className="text-sm text-gray-300">Attending</span>
                        </label>
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name={`guest-${guest.guest_id}`}
                            checked={response?.attending === false}
                            onChange={() => handleGuestToggle(guest.guest_id, false)}
                            className="mr-2 text-red-500 focus:ring-red-500 bg-[#1a1f2e] border-gray-600"
                          />
                          <span className="text-sm text-gray-300">Not Attending</span>
                        </label>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Total Attending Count */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Total Number Attending (out of {maxGuests} reserved seats)
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setAttendingCount(Math.max(0, attendingCount - 1))}
                  disabled={attendingCount <= 0}
                  className="w-12 h-12 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white hover:bg-[#252b3b] hover:border-[#e05d38] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-2xl"
                >
                  −
                </button>
                <div className="flex-1 max-w-[100px]">
                  <input
                    type="number"
                    min="0"
                    max={maxGuests}
                    value={attendingCount}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 0
                      setAttendingCount(Math.min(maxGuests, Math.max(0, value)))
                    }}
                    className="w-full bg-[#1a1f2e] border border-gray-700 rounded-lg px-4 py-3 text-white text-center text-xl font-semibold focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                    required
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setAttendingCount(Math.min(maxGuests, attendingCount + 1))}
                  disabled={attendingCount >= maxGuests}
                  className="w-12 h-12 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white hover:bg-[#252b3b] hover:border-[#e05d38] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-2xl"
                >
                  +
                </button>
              </div>
              {attendingCount > maxGuests && (
                <p className="text-sm text-red-400 mt-2">
                  Cannot exceed {maxGuests} reserved seats
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Message to the Couple (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="block w-full bg-[#1a1f2e] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                placeholder="Share your excitement, well wishes, or any special notes..."
              />
            </div>
          </div>
        </form>

        {/* Fixed Footer */}
        <div className="flex justify-end space-x-3 p-6 md:p-8 border-t border-gray-700/50 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={loading || loadingNotAttending}
            className="px-6 py-3 bg-[#1a1f2e] hover:bg-[#252b3b] text-white rounded-lg transition-colors font-medium border border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleNotAttending}
            disabled={loading || loadingNotAttending}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingNotAttending ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Submitting...
              </span>
            ) : (
              'Not Attending'
            )}
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading || loadingNotAttending || attendingCount > maxGuests}
            className="px-6 py-3 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Submitting...
              </span>
            ) : (
              currentRsvp ? 'Update RSVP' : 'Submit RSVP'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}