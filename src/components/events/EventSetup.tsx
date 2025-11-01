import { useState } from 'react'
import { EventType } from '@/lib/database.types'
import { createEvent, getEventTypes } from '@/services/eventService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert } from '@/components/ui/Alert'

interface EventSetupProps {
  onComplete?: () => void
  showSkip?: boolean
  onSkip?: () => void
}

export function EventSetup({ onComplete, showSkip = false, onSkip }: EventSetupProps) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    event_type: '' as EventType | '',
    event_name: '',
    event_date: '',
    venue_name: '',
    venue_address: '',
    max_capacity: 100,
    description: ''
  })

  const eventTypes = getEventTypes()

  const handleSelectEventType = (type: EventType) => {
    setFormData(prev => ({ ...prev, event_type: type }))
    setStep(2)
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.event_type || !formData.event_name) {
      setError('Please fill in all required fields')
      return
    }

    try {
      setLoading(true)
      setError(null)

      await createEvent({
        event_name: formData.event_name,
        event_type: formData.event_type,
        event_date: formData.event_date || undefined,
        venue_name: formData.venue_name || undefined,
        venue_address: formData.venue_address || undefined,
        max_capacity: formData.max_capacity || 100,
        description: formData.description || undefined
      }, true) // Set as primary event

      onComplete?.()
    } catch (err) {
      console.error('Error creating event:', err)
      setError(err instanceof Error ? err.message : 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#1a1f2e] flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Create Your Event</h1>
          <p className="text-gray-400">
            {step === 1 
              ? 'Select the type of event you\'re planning' 
              : 'Tell us more about your event'}
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className={`w-3 h-3 rounded-full ${step >= 1 ? 'bg-[#e05d38]' : 'bg-gray-600'}`} />
          <div className={`w-12 h-1 ${step >= 2 ? 'bg-[#e05d38]' : 'bg-gray-600'}`} />
          <div className={`w-3 h-3 rounded-full ${step >= 2 ? 'bg-[#e05d38]' : 'bg-gray-600'}`} />
        </div>

        {error && (
          <Alert variant="error" className="mb-6">
            {error}
          </Alert>
        )}

        {/* Step 1: Event Type Selection */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {eventTypes.map((type) => (
              <div
                key={type.value}
                className="bg-[#252b3b] rounded-lg border-2 border-gray-700/50 cursor-pointer transition-all duration-200 hover:scale-105 hover:border-[#e05d38] hover:shadow-lg hover:shadow-[#e05d38]/20"
                onClick={() => handleSelectEventType(type.value)}
              >
                <div className="p-8 text-center">
                  <div className="text-5xl mb-4">
                    {getEventIcon(type.value)}
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {type.label}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 2: Event Details */}
        {step === 2 && (
          <Card className="bg-[#252b3b] border-gray-700">
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                {/* Event Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Event Name <span className="text-red-400">*</span>
                  </label>
                  <Input
                    type="text"
                    value={formData.event_name}
                    onChange={(e) => handleInputChange('event_name', e.target.value)}
                    placeholder="e.g., John & Jane's Wedding"
                    required
                    disabled={loading}
                  />
                </div>

                {/* Event Date and Max Capacity - Same Line */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Event Date
                    </label>
                    <Input
                      type="date"
                      value={formData.event_date}
                      onChange={(e) => handleInputChange('event_date', e.target.value)}
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Expected Guest Capacity
                    </label>
                    <Input
                      type="number"
                      value={formData.max_capacity}
                      onChange={(e) => handleInputChange('max_capacity', parseInt(e.target.value) || 100)}
                      min="1"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Venue Name and Address - Same Line */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Venue Name
                    </label>
                    <Input
                      type="text"
                      value={formData.venue_name}
                      onChange={(e) => handleInputChange('venue_name', e.target.value)}
                      placeholder="e.g., Grand Ballroom Hotel"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Venue Address
                    </label>
                    <Input
                      type="text"
                      value={formData.venue_address}
                      onChange={(e) => handleInputChange('venue_address', e.target.value)}
                      placeholder="Full address"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    className="w-full px-4 py-2 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#e05d38] focus:ring-1 focus:ring-[#e05d38] transition-colors resize-none"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Any additional details about your event"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  disabled={loading}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !formData.event_name}
                  className="flex-1 bg-pink-400 hover:bg-pink-500 text-white"
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Creating Event...
                    </>
                  ) : (
                    'Create Event'
                  )}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Skip Option */}
        {showSkip && step === 1 && (
          <div className="text-center mt-6">
            <button
              onClick={onSkip}
              className="text-sm text-gray-500 hover:text-gray-400 transition-colors"
            >
              Skip for now
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Helper function to get emoji/icon for event type
function getEventIcon(eventType: EventType): string {
  const icons: Record<EventType, string> = {
    wedding: '💒',
    birthday: '🎂',
    anniversary: '💝',
    corporate_event: '🏢',
    baby_shower: '👶',
    engagement: '💍',
    graduation: '🎓',
    retirement: '🎉',
    other: '📅'
  }
  
  return icons[eventType] || '📅'
}
