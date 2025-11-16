import { useState, useEffect } from 'react'
import { useEvent } from '@/contexts/EventContext'
import { updateEvent } from '@/services/eventService'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert } from '@/components/ui/Alert'
import type { Database } from '@/lib/database.types'

type EventType = Database['public']['Enums']['event_type']

export function SettingsPage() {
  const { currentEvent } = useEvent()
  const [openAccordion, setOpenAccordion] = useState<string | null>('event-settings')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const [formData, setFormData] = useState<{
    event_name: string
    event_type: EventType
    event_date: string
    venue_name: string
    venue_address: string
    max_capacity: number
    rsvp_deadline: string
    description: string
  }>({
    event_name: '',
    event_type: 'wedding',
    event_date: '',
    venue_name: '',
    venue_address: '',
    max_capacity: 100,
    rsvp_deadline: '',
    description: '',
  })

  useEffect(() => {
    if (currentEvent) {
      setFormData({
        event_name: currentEvent.event_name || '',
        event_type: (currentEvent.event_type || 'wedding') as EventType,
        event_date: currentEvent.event_date || '',
        venue_name: currentEvent.venue_name || '',
        venue_address: currentEvent.venue_address || '',
        max_capacity: currentEvent.max_capacity || 100,
        rsvp_deadline: currentEvent.rsvp_deadline || '',
        description: currentEvent.description || '',
      })
    }
  }, [currentEvent])

  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'max_capacity' ? parseInt(value) || 0 : value,
    }))
  }

  const handleSave = async () => {
    if (!currentEvent) return
    
    setIsSaving(true)
    setError(null)
    setSuccess(null)

    try {
      await updateEvent(currentEvent.event_id, formData)
      // Refresh will happen via EventContext
      setSuccess('Event settings updated successfully!')
      setIsEditing(false)
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Failed to update event settings')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (currentEvent) {
      setFormData({
        event_name: currentEvent.event_name || '',
        event_type: (currentEvent.event_type || 'wedding') as EventType,
        event_date: currentEvent.event_date || '',
        venue_name: currentEvent.venue_name || '',
        venue_address: currentEvent.venue_address || '',
        max_capacity: currentEvent.max_capacity || 100,
        rsvp_deadline: currentEvent.rsvp_deadline || '',
        description: currentEvent.description || '',
      })
    }
    setIsEditing(false)
    setError(null)
  }

  if (!currentEvent) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner />
      </div>
    )
  }

  const eventTypes = [
    { value: 'wedding', label: 'Wedding' },
    { value: 'birthday', label: 'Birthday' },
    { value: 'anniversary', label: 'Anniversary' },
    { value: 'corporate_event', label: 'Corporate Event' },
    { value: 'baby_shower', label: 'Baby Shower' },
    { value: 'engagement', label: 'Engagement' },
    { value: 'graduation', label: 'Graduation' },
    { value: 'retirement', label: 'Retirement' },
    { value: 'other', label: 'Other' },
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-gray-400">Manage your event configuration and preferences</p>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="mb-6">
          <Alert variant="error">{error}</Alert>
        </div>
      )}
      
      {success && (
        <div className="mb-6">
          <Alert variant="success">{success}</Alert>
        </div>
      )}

      {/* Accordion Container */}
      <div className="space-y-4">
        {/* Event Settings Accordion */}
        <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
          {/* Accordion Header */}
          <button
            onClick={() => toggleAccordion('event-settings')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-[#1a1f2e] transition-colors"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-[#e05d38]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-white font-medium text-lg">Event Settings</span>
            </div>
            <svg 
              className={`w-5 h-5 text-gray-400 transition-transform ${openAccordion === 'event-settings' ? 'rotate-180' : ''}`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Accordion Content */}
          {openAccordion === 'event-settings' && (
            <div className="px-6 pb-6 border-t border-gray-700/30 pt-6 space-y-6">
              {/* Edit/Save Buttons */}
              <div className="flex justify-end gap-3">
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors font-medium flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="px-4 py-2 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSaving ? (
                        <>
                          <LoadingSpinner size="sm" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Save Changes
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Event Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Event Name <span className="text-red-400">*</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="event_name"
                      value={formData.event_name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                      placeholder="Enter event name"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white">
                      {formData.event_name || '-'}
                    </div>
                  )}
                </div>

                {/* Event Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Event Type <span className="text-red-400">*</span>
                  </label>
                  {isEditing ? (
                    <select
                      name="event_type"
                      value={formData.event_type}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                    >
                      {eventTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white">
                      {eventTypes.find(t => t.value === formData.event_type)?.label || '-'}
                    </div>
                  )}
                </div>

                {/* Event Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Event Date
                  </label>
                  {isEditing ? (
                    <input
                      type="date"
                      name="event_date"
                      value={formData.event_date}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white">
                      {formData.event_date ? new Date(formData.event_date + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
                    </div>
                  )}
                </div>

                {/* Venue Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Venue Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="venue_name"
                      value={formData.venue_name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                      placeholder="Enter venue name"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white">
                      {formData.venue_name || '-'}
                    </div>
                  )}
                </div>

                {/* Max Capacity */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Max Capacity
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      name="max_capacity"
                      value={formData.max_capacity}
                      onChange={handleInputChange}
                      min="1"
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                      placeholder="Enter max capacity"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white">
                      {formData.max_capacity || '-'}
                    </div>
                  )}
                </div>

                {/* Venue Address */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Venue Address
                  </label>
                  {isEditing ? (
                    <textarea
                      name="venue_address"
                      value={formData.venue_address}
                      onChange={handleInputChange}
                      rows={2}
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent resize-none"
                      placeholder="Enter venue address"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white min-h-[60px]">
                      {formData.venue_address || '-'}
                    </div>
                  )}
                </div>

                {/* RSVP Deadline */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    RSVP Deadline
                  </label>
                  {isEditing ? (
                    <input
                      type="date"
                      name="rsvp_deadline"
                      value={formData.rsvp_deadline}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white">
                      {formData.rsvp_deadline ? new Date(formData.rsvp_deadline + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  {isEditing ? (
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#e05d38] focus:border-transparent resize-none"
                      placeholder="Enter event description"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white min-h-[100px] whitespace-pre-wrap">
                      {formData.description || '-'}
                    </div>
                  )}
                </div>
              </div>

              {/* Event Metadata */}
              <div className="pt-6 border-t border-gray-700/30">
                <h3 className="text-sm font-medium text-gray-400 mb-3">Event Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Event ID:</span>
                    <span className="text-gray-400 ml-2 font-mono">{currentEvent.event_id}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Created:</span>
                    <span className="text-gray-400 ml-2">
                      {currentEvent.created_at ? new Date(currentEvent.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      }) : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Last Updated:</span>
                    <span className="text-gray-400 ml-2">
                      {currentEvent.updated_at ? new Date(currentEvent.updated_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      }) : '-'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Additional Settings Accordions can be added here */}
        {/* Example: Notification Settings, Privacy Settings, etc. */}
      </div>
    </div>
  )
}
