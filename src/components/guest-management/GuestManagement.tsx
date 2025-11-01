import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useGuests, useFamily } from '@/hooks/useFamilies'
import { Button, Input, Card, CardHeader, CardContent, CardFooter, Alert } from '@/components/ui'
import { getInitials } from '@/lib/utils'

const guestSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional(),
  age_group: z.enum(['adult', 'child', 'infant']),
  dietary_restrictions: z.string().optional(),
})

type GuestFormData = z.infer<typeof guestSchema>

interface GuestManagementProps {
  familyId: string
  onBack: () => void
}

export function GuestManagement({ familyId, onBack }: GuestManagementProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const { family } = useFamily(familyId)
  const { guests, loading, createGuest, updateGuest, deleteGuest, setFamilyHead } = useGuests(familyId)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<GuestFormData>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      age_group: 'adult',
    }
  })

  const onSubmit = async (data: GuestFormData) => {
    setError(null)
    setSuccess(null)
    
    const guestData = {
      family_id: familyId,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email || null,
      phone: data.phone || null,
      age_group: data.age_group,
      is_family_head: guests.length === 0, // First guest becomes family head
      dietary_restrictions: data.dietary_restrictions 
        ? data.dietary_restrictions.split(',').map(r => r.trim()).filter(Boolean)
        : [],
    }

    const result = await createGuest(guestData)
    
    if (result.success) {
      setShowCreateForm(false)
      reset()
      setSuccess('Guest added successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } else {
      setError(result.error || 'Failed to create guest')
    }
  }

  const handleDeleteGuest = async (guestId: string, guestName: string) => {
    if (!confirm(`Are you sure you want to remove ${guestName} from this family?`)) {
      return
    }

    const result = await deleteGuest(guestId)
    
    if (result.success) {
      setSuccess('Guest removed successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } else {
      setError(result.error || 'Failed to delete guest')
    }
  }

  const handleSetFamilyHead = async (guestId: string, guestName: string) => {
    if (!confirm(`Make ${guestName} the family head? They will receive the invitation and manage RSVPs.`)) {
      return
    }

    const result = await setFamilyHead(guestId)
    
    if (result.success) {
      setSuccess('Family head updated successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } else {
      setError(result.error || 'Failed to update family head')
    }
  }

  const getAgeGroupBadge = (ageGroup: string) => {
    const colors = {
      adult: 'bg-green-500/20 text-green-400',
      child: 'bg-blue-500/20 text-blue-400',
      infant: 'bg-purple-500/20 text-purple-400'
    }
    return `inline-flex px-2 py-1 text-xs font-semibold rounded-full ${colors[ageGroup as keyof typeof colors] || colors.adult}`
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e05d38] mx-auto mb-4"></div>
        <p className="text-gray-400">Loading guests...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            ← Back to Families
          </Button>
          <div>
            <h3 className="text-xl font-serif font-bold text-white">
              {family?.family_name || 'Loading...'}
            </h3>
            <p className="text-gray-400">
              {family?.seats_allocated} seats allocated • {guests.length} guests added
            </p>
          </div>
        </div>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? 'Cancel' : 'Add Guest'}
        </Button>
      </div>

      {error && (
        <Alert variant="error" dismissible onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" dismissible onDismiss={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Capacity Warning */}
      {guests.length > (family?.seats_allocated || 0) && (
        <Alert variant="warning">
          <strong>Over Capacity:</strong> You have {guests.length} guests but only {family?.seats_allocated} seats allocated.
          Consider updating the seat allocation for this family.
        </Alert>
      )}

      {/* Create Guest Form */}
      {showCreateForm && (
        <Card className="bg-[#252b3b] border-gray-700">
          <CardHeader>
            <h4 className="text-lg font-semibold text-white">Add New Guest</h4>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  {...register('first_name')}
                  label="First Name *"
                  placeholder="John"
                  error={errors.first_name?.message}
                />
                
                <Input
                  {...register('last_name')}
                  label="Last Name *"
                  placeholder="Smith"
                  error={errors.last_name?.message}
                />
                
                <Input
                  {...register('email')}
                  type="email"
                  label="Email Address"
                  placeholder="john.smith@email.com"
                  error={errors.email?.message}
                />
                
                <Input
                  {...register('phone')}
                  label="Phone Number"
                  placeholder="+1 (555) 123-4567"
                  error={errors.phone?.message}
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Age Group *
                  </label>
                  <select 
                    {...register('age_group')}
                    className="block w-full rounded-md bg-[#1e2433] border-gray-700 text-white shadow-sm focus:border-[#e05d38] focus:ring-[#e05d38] sm:text-sm"
                  >
                    <option value="adult">Adult (18+)</option>
                    <option value="child">Child (2-17)</option>
                    <option value="infant">Infant (Under 2)</option>
                  </select>
                  {errors.age_group && (
                    <p className="mt-1 text-sm text-red-400">{errors.age_group.message}</p>
                  )}
                </div>
                
                <Input
                  {...register('dietary_restrictions')}
                  label="Dietary Restrictions"
                  placeholder="Vegetarian, Gluten-free, etc."
                  helper="Separate multiple restrictions with commas"
                  error={errors.dietary_restrictions?.message}
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  Add Guest
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Guests List */}
      <div className="space-y-4">
        {guests.length === 0 ? (
          <Card className="bg-[#252b3b] border-gray-700">
            <CardContent className="text-center py-8">
              <p className="text-gray-400">No guests added yet. Add your first guest to get started!</p>
            </CardContent>
          </Card>
        ) : (
          guests.map((guest) => (
            <Card key={guest.guest_id} className="hover:shadow-md transition-shadow bg-[#252b3b] border-gray-700">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-[#e05d38]/20 flex items-center justify-center">
                        <span className="text-sm font-medium text-[#e05d38]">
                          {getInitials(guest.first_name, guest.last_name)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="text-lg font-semibold text-white">
                          {guest.first_name} {guest.last_name}
                        </h4>
                        {guest.is_family_head && (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-500/20 text-yellow-400">
                            Family Head
                          </span>
                        )}
                        <span className={getAgeGroupBadge(guest.age_group)}>
                          {guest.age_group}
                        </span>
                      </div>
                      
                      <div className="mt-1 space-y-1">
                        {guest.email && (
                          <p className="text-sm text-gray-400">{guest.email}</p>
                        )}
                        {guest.phone && (
                          <p className="text-sm text-gray-400">{guest.phone}</p>
                        )}
                        {guest.dietary_restrictions && guest.dietary_restrictions.length > 0 && (
                          <p className="text-sm text-gray-500">
                            Dietary: {guest.dietary_restrictions.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="flex justify-between space-x-2">
                <div className="flex space-x-2">
                  {!guest.is_family_head && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleSetFamilyHead(guest.guest_id, `${guest.first_name} ${guest.last_name}`)}
                    >
                      Make Family Head
                    </Button>
                  )}
                </div>
                <Button 
                  size="sm" 
                  variant="danger"
                  onClick={() => handleDeleteGuest(guest.guest_id, `${guest.first_name} ${guest.last_name}`)}
                >
                  Remove
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Family Summary */}
      {guests.length > 0 && (
        <Card className="bg-[#252b3b] border-gray-700">
          <CardContent className="pt-6">
            <h4 className="text-lg font-semibold text-white mb-4">Family Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-[#e05d38]">{guests.length}</div>
                <div className="text-sm text-gray-400">Total Guests</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-500">
                  {guests.filter(g => g.age_group === 'adult').length}
                </div>
                <div className="text-sm text-gray-400">Adults</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-500">
                  {guests.filter(g => g.age_group === 'child').length}
                </div>
                <div className="text-sm text-gray-400">Children</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-500">
                  {guests.filter(g => g.age_group === 'infant').length}
                </div>
                <div className="text-sm text-gray-400">Infants</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}