import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useFamilies } from '@/hooks/useFamilies'
import { FamilyService } from '@/services/familyService'
import { Button, Input, Card, CardHeader, CardContent, CardFooter, Alert } from '@/components/ui'
import { EmailService } from '@/services/emailService'
import { format } from 'date-fns'
import { supabase } from '@/lib/supabase'

const familySchema = z.object({
  family_name: z.string().min(1, 'Family name is required'),
  primary_contact_email: z.string().email('Invalid email address').optional().or(z.literal('')),
  seats_allocated: z.number().min(1, 'At least 1 seat is required'),
})

type FamilyFormData = z.infer<typeof familySchema>

interface FamilyManagementProps {
  weddingId: string
  onFamilySelected: (familyId: string) => void
}

export function FamilyManagement({ weddingId, onFamilySelected }: FamilyManagementProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [sendingInvitation, setSendingInvitation] = useState<string | null>(null)
  const [wedding, setWedding] = useState<any>(null)
  
  const { families, loading, createFamily, deleteFamily, regenerateToken, refreshFamilies } = useFamilies(weddingId)

  // Fetch wedding details for email templates
  useEffect(() => {
    const fetchWedding = async () => {
      const { data } = await supabase
        .from('weddings')
        .select('*')
        .eq('wedding_id', weddingId)
        .single()
      
      if (data) {
        setWedding(data)
      }
    }
    
    fetchWedding()
  }, [weddingId])

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FamilyFormData>({
    resolver: zodResolver(familySchema),
    defaultValues: {
      seats_allocated: 2,
    }
  })

  const onSubmit = async (data: FamilyFormData) => {
    setError(null)
    setSuccess(null)
    
    const familyData = {
      wedding_id: weddingId,
      family_name: data.family_name,
      primary_contact_email: data.primary_contact_email || null,
      seats_allocated: data.seats_allocated,
    }

    const result = await createFamily(familyData)
    
    if (result.success) {
      setShowCreateForm(false)
      reset()
      setSuccess('Family created successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } else {
      setError(result.error || 'Failed to create family')
    }
  }

  const handleDeleteFamily = async (familyId: string, familyName: string) => {
    if (!confirm(`Are you sure you want to delete "${familyName}" family? This will also delete all guests in this family.`)) {
      return
    }

    const result = await deleteFamily(familyId)
    
    if (result.success) {
      setSuccess('Family deleted successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } else {
      setError(result.error || 'Failed to delete family')
    }
  }

  const handleRegenerateToken = async (familyId: string) => {
    if (!confirm('Are you sure you want to regenerate the invitation link? The old link will no longer work.')) {
      return
    }

    const result = await regenerateToken(familyId)
    
    if (result.success) {
      setSuccess('Invitation link regenerated!')
      setTimeout(() => setSuccess(null), 3000)
    } else {
      setError(result.error || 'Failed to regenerate token')
    }
  }

  const copyInvitationLink = (token: string) => {
    const link = `${window.location.origin}/invitation/${token}`
    navigator.clipboard.writeText(link)
    setSuccess('Invitation link copied to clipboard!')
    setTimeout(() => setSuccess(null), 2000)
  }

  const handleSendInvitation = async (family: any) => {
    if (!family.primary_contact_email) {
      setError('Cannot send invitation: No email address provided for this family')
      return
    }

    if (!wedding) {
      setError('Cannot send invitation: Wedding details not loaded')
      return
    }

    setSendingInvitation(family.family_id)
    setError(null)
    
    try {
      const invitationUrl = `${window.location.origin}/invitation/${family.invitation_token}`
      
      const emailData = {
        familyName: family.family_name,
        coupleName: wedding.couple_name,
        weddingDate: format(new Date(wedding.wedding_date), 'MMMM d, yyyy'),
        venueName: wedding.venue_name || 'Our Wedding Venue',
        invitationUrl,
        rsvpDeadline: wedding.rsvp_deadline 
          ? format(new Date(wedding.rsvp_deadline), 'MMMM d, yyyy')
          : undefined
      }

      const result = await EmailService.sendInvitationEmail(
        family.primary_contact_email,
        emailData
      )

      if (result.success) {
        // Update invitation_sent_at timestamp
        await FamilyService.markInvitationSent(family.family_id)
        
        await refreshFamilies()
        setSuccess(`Invitation sent to ${family.family_name}!`)
        setTimeout(() => setSuccess(null), 3000)
      } else {
        setError(result.error || 'Failed to send invitation email')
      }
    } catch (err) {
      setError('Failed to send invitation email')
      console.error(err)
    } finally {
      setSendingInvitation(null)
    }
  }

  const handleSendAllInvitations = async () => {
    const familiesWithEmail = families.filter(f => f.primary_contact_email && !f.invitation_sent_at)
    
    if (familiesWithEmail.length === 0) {
      setError('No families with email addresses to send invitations to')
      return
    }

    if (!confirm(`Send invitations to ${familiesWithEmail.length} families?`)) {
      return
    }

    let successCount = 0
    let errorCount = 0

    for (const family of familiesWithEmail) {
      try {
        const invitationUrl = `${window.location.origin}/invitation/${family.invitation_token}`
        
        const emailData = {
          familyName: family.family_name,
          coupleName: wedding.couple_name,
          weddingDate: format(new Date(wedding.wedding_date), 'MMMM d, yyyy'),
          venueName: wedding.venue_name || 'Our Wedding Venue',
          invitationUrl,
          rsvpDeadline: wedding.rsvp_deadline 
            ? format(new Date(wedding.rsvp_deadline), 'MMMM d, yyyy')
            : undefined
        }

        const result = await EmailService.sendInvitationEmail(
          family.primary_contact_email!,
          emailData
        )

        if (result.success) {
          await FamilyService.markInvitationSent(family.family_id)
          successCount++
        } else {
          errorCount++
        }
      } catch (err) {
        errorCount++
        console.error(err)
      }
    }

    await refreshFamilies()
    
    if (successCount > 0) {
      setSuccess(`Sent ${successCount} invitation${successCount > 1 ? 's' : ''} successfully!`)
    }
    if (errorCount > 0) {
      setError(`Failed to send ${errorCount} invitation${errorCount > 1 ? 's' : ''}`)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading families...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-serif font-bold text-gray-900">Family Management</h3>
          <p className="text-gray-600">Manage guest families and their invitation links</p>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="outline"
            onClick={handleSendAllInvitations}
            disabled={!wedding || families.filter(f => f.primary_contact_email && !f.invitation_sent_at).length === 0}
          >
            Send All Invitations
          </Button>
          <Button onClick={() => setShowCreateForm(!showCreateForm)}>
            {showCreateForm ? 'Cancel' : 'Add Family'}
          </Button>
        </div>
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

      {/* Create Family Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <h4 className="text-lg font-semibold">Add New Family</h4>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  {...register('family_name')}
                  label="Family Name *"
                  placeholder="The Smith Family"
                  error={errors.family_name?.message}
                />
                
                <Input
                  {...register('seats_allocated', { valueAsNumber: true })}
                  type="number"
                  label="Seats Allocated *"
                  placeholder="2"
                  helper="Number of seats reserved for this family"
                  error={errors.seats_allocated?.message}
                />
              </div>
              
              <Input
                {...register('primary_contact_email')}
                type="email"
                label="Primary Contact Email"
                placeholder="john.smith@email.com"
                helper="Optional: Email address for the family head"
                error={errors.primary_contact_email?.message}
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
                  Add Family
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Families List */}
      <div className="grid gap-4">
        {families.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No families added yet. Create your first family to get started!</p>
            </CardContent>
          </Card>
        ) : (
          families.map((family) => (
            <Card key={family.family_id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900">{family.family_name}</h4>
                    {family.primary_contact_email && (
                      <p className="text-sm text-gray-600 mt-1">{family.primary_contact_email}</p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>Seats: {family.seats_allocated}</span>
                      <span>Guests: {family.guests?.length || 0}</span>
                      {family.invitation_sent_at && (
                        <span>Sent: {new Date(family.invitation_sent_at).toLocaleDateString()}</span>
                      )}
                    </div>
                    
                    {/* Invitation Link */}
                    {family.invitation_token && (
                      <div className="mt-3 p-2 bg-gray-50 rounded border">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">Invitation Link:</span>
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => copyInvitationLink(family.invitation_token!)}
                            >
                              Copy Link
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleRegenerateToken(family.family_id)}
                            >
                              Regenerate
                            </Button>
                          </div>
                        </div>
                        <code className="text-xs text-gray-600 block mt-1 truncate">
                          {window.location.origin}/invitation/{family.invitation_token}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="flex justify-between space-x-2">
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => onFamilySelected(family.family_id)}
                  >
                    Manage Guests ({family.guests?.length || 0})
                  </Button>
                  {family.primary_contact_email && !family.invitation_sent_at && (
                    <Button 
                      size="sm"
                      onClick={() => handleSendInvitation(family)}
                      disabled={sendingInvitation === family.family_id}
                    >
                      {sendingInvitation === family.family_id ? 'Sending...' : 'Send Invitation'}
                    </Button>
                  )}
                  {family.primary_contact_email && family.invitation_sent_at && (
                    <Button 
                      size="sm"
                      variant="ghost"
                      onClick={() => handleSendInvitation(family)}
                      disabled={sendingInvitation === family.family_id}
                    >
                      {sendingInvitation === family.family_id ? 'Sending...' : 'Resend'}
                    </Button>
                  )}
                </div>
                <Button 
                  size="sm" 
                  variant="danger"
                  onClick={() => handleDeleteFamily(family.family_id, family.family_name)}
                >
                  Delete Family
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Summary Stats */}
      {families.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary-600">{families.length}</div>
                <div className="text-sm text-gray-600">Families</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {families.reduce((sum, f) => sum + (f.guests?.length || 0), 0)}
                </div>
                <div className="text-sm text-gray-600">Total Guests</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {families.reduce((sum, f) => sum + f.seats_allocated, 0)}
                </div>
                <div className="text-sm text-gray-600">Seats Allocated</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {families.filter(f => f.invitation_sent_at).length}
                </div>
                <div className="text-sm text-gray-600">Invitations Sent</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}