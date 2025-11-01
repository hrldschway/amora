import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { useWeddings } from '@/hooks/useWeddings'
import { Button, Input, Card, CardHeader, CardContent, Alert } from '@/components/ui'
import { formatDate } from '@/lib/utils'

const weddingSchema = z.object({
  couple_name: z.string().min(1, 'Couple names are required'),
  wedding_date: z.string().min(1, 'Wedding date is required'),
  venue_name: z.string().optional(),
  venue_address: z.string().optional(),
  max_capacity: z.number().min(1, 'Capacity must be at least 1').optional(),
  rsvp_deadline: z.string().optional(),
})

type WeddingFormData = z.infer<typeof weddingSchema>

interface WeddingSetupProps {
  onWeddingSelected: (weddingId: string) => void
}

export function WeddingSetup({ onWeddingSelected }: WeddingSetupProps) {
  const navigate = useNavigate()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { weddings, loading, createWedding } = useWeddings()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<WeddingFormData>({
    resolver: zodResolver(weddingSchema),
  })

  const onSubmit = async (data: WeddingFormData) => {
    setError(null)
    
    const weddingData = {
      ...data,
      max_capacity: data.max_capacity || 100,
      rsvp_deadline: data.rsvp_deadline || null,
    }

    const result = await createWedding(weddingData)
    
    if (result.success && result.data) {
      setShowCreateForm(false)
      reset()
      onWeddingSelected(result.data.wedding_id)
    } else {
      setError(result.error || 'Failed to create wedding')
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e05d38] mx-auto mb-4"></div>
        <p className="text-gray-400">Loading weddings...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-serif font-bold text-white mb-2">
          Event Management
        </h2>
        <p className="text-gray-400">
          Select an existing event or create a new one to manage guests
        </p>
      </div>

      {error && (
        <Alert variant="error" dismissible onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Existing Weddings */}
      {weddings.length > 0 && (
        <Card className="bg-[#252b3b] border-gray-700">
          <CardHeader>
            <h3 className="text-lg font-semibold text-white">Your Events</h3>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {weddings.map((wedding) => (
                <div
                  key={wedding.wedding_id}
                  className="border border-gray-700 rounded-lg p-4 hover:border-[#e05d38] transition-colors cursor-pointer bg-[#1e2433]"
                  onClick={() => onWeddingSelected(wedding.wedding_id)}
                >
                  <h4 className="font-semibold text-white">{wedding.couple_name}</h4>
                  <p className="text-sm text-gray-400 mt-1">
                    {formatDate(wedding.wedding_date)}
                  </p>
                  {wedding.venue_name && (
                    <p className="text-sm text-gray-500 mt-1">{wedding.venue_name}</p>
                  )}
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-xs text-gray-500">
                      Capacity: {wedding.max_capacity}
                    </span>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/reports/${wedding.wedding_id}`)
                        }}
                      >
                        View Reports
                      </Button>
                      <Button size="sm" variant="outline">
                        Manage Guests
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create New Wedding */}
      <Card className="bg-[#252b3b] border-gray-700">
        <CardHeader>
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">Create New Event</h3>
            <Button 
              onClick={() => setShowCreateForm(!showCreateForm)}
              variant={showCreateForm ? 'secondary' : 'primary'}
            >
              {showCreateForm ? 'Cancel' : 'Create Wedding'}
            </Button>
          </div>
        </CardHeader>
        
        {showCreateForm && (
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  {...register('couple_name')}
                  label="Couple Names *"
                  placeholder="John & Jane Smith"
                  error={errors.couple_name?.message}
                />
                
                <Input
                  {...register('wedding_date')}
                  type="date"
                  label="Wedding Date *"
                  error={errors.wedding_date?.message}
                />
                
                <Input
                  {...register('venue_name')}
                  label="Venue Name"
                  placeholder="Grand Ballroom Hotel"
                  error={errors.venue_name?.message}
                />
                
                <Input
                  {...register('max_capacity', { valueAsNumber: true })}
                  type="number"
                  label="Maximum Capacity"
                  placeholder="150"
                  helper="Total number of guests you can accommodate"
                  error={errors.max_capacity?.message}
                />
                
                <Input
                  {...register('rsvp_deadline')}
                  type="date"
                  label="RSVP Deadline"
                  error={errors.rsvp_deadline?.message}
                />
              </div>
              
              <Input
                {...register('venue_address')}
                label="Venue Address"
                placeholder="123 Wedding Avenue, City, State 12345"
                error={errors.venue_address?.message}
              />
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  Create Wedding
                </Button>
              </div>
            </form>
          </CardContent>
        )}
      </Card>
    </div>
  )
}