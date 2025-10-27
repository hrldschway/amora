import { useState } from 'react'
import { invitationService, type InvitationData } from '@/services/invitationService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Alert } from '@/components/ui/Alert'

interface RsvpFormProps {
  invitation: InvitationData
  onClose: () => void
  onSubmit: () => void
}

export function RsvpForm({ invitation, onClose, onSubmit }: RsvpFormProps) {
  const { family, guests, maxGuests, currentRsvp } = invitation
  
  const [attendingCount, setAttendingCount] = useState(
    currentRsvp?.attending_count || 0
  )
  const [message, setMessage] = useState(currentRsvp?.message || '')
  const [dietaryRequirements, setDietaryRequirements] = useState(
    currentRsvp?.dietary_requirements || ''
  )
  const [guestResponses, setGuestResponses] = useState(
    guests.map(guest => ({
      guest_id: guest.guest_id,
      attending: currentRsvp?.attending_count ? 
        (currentRsvp.attending_count > 0) : false,
      meal_preference: '',
    }))
  )
  const [loading, setLoading] = useState(false)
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
        dietary_requirements: dietaryRequirements.trim() || undefined,
        guest_responses: guestResponses,
      })

      onSubmit()
    } catch (err) {
      setError('Failed to submit RSVP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-playfair font-semibold text-gray-900">
              RSVP Response
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <Alert variant="error" className="mb-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Individual Guest Responses */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Who will be attending?
              </h3>
              <div className="space-y-3">
                {guests.map((guest) => {
                  const response = guestResponses.find(r => r.guest_id === guest.guest_id)
                  return (
                    <div
                      key={guest.guest_id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center">
                        <span className="font-medium text-gray-900">
                          {guest.first_name} {guest.last_name}
                        </span>
                        {guest.is_family_head && (
                          <span className="ml-2 text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded">
                            Primary Contact
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name={`guest-${guest.guest_id}`}
                            checked={response?.attending === true}
                            onChange={() => handleGuestToggle(guest.guest_id, true)}
                            className="mr-2 text-primary-600 focus:ring-primary-500"
                          />
                          <span className="text-sm text-gray-700">Attending</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name={`guest-${guest.guest_id}`}
                            checked={response?.attending === false}
                            onChange={() => handleGuestToggle(guest.guest_id, false)}
                            className="mr-2 text-red-600 focus:ring-red-500"
                          />
                          <span className="text-sm text-gray-700">Not Attending</span>
                        </label>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Total Attending Count */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Number Attending (out of {maxGuests} reserved seats)
              </label>
              <Input
                type="number"
                min="0"
                max={maxGuests}
                value={attendingCount}
                onChange={(e) => setAttendingCount(parseInt(e.target.value) || 0)}
                className="w-32"
                required
              />
              {attendingCount > maxGuests && (
                <p className="text-sm text-red-600 mt-1">
                  Cannot exceed {maxGuests} reserved seats
                </p>
              )}
            </div>

            {/* Dietary Requirements */}
            {attendingCount > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dietary Requirements or Allergies
                </label>
                <textarea
                  value={dietaryRequirements}
                  onChange={(e) => setDietaryRequirements(e.target.value)}
                  rows={3}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                  placeholder="Please let us know about any dietary restrictions, allergies, or special meal preferences..."
                />
              </div>
            )}

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message to the Couple (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                placeholder="Share your excitement, well wishes, or any special notes..."
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={attendingCount > maxGuests}
              >
                {currentRsvp ? 'Update RSVP' : 'Submit RSVP'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}