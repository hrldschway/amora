import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useFamilies } from '@/hooks/useFamilies'
import { FamilyService } from '@/services/familyService'
import { Button, Input, Card, CardHeader, CardContent, Alert } from '@/components/ui'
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
  
  const { families, loading, createFamily, deleteFamily, refreshFamilies } = useFamilies(weddingId)

  // Fetch wedding details for email templates
  useEffect(() => {
    const fetchWedding = async () => {
      const { data } = await supabase
        .from('events')
        .select('*')
        .eq('event_id', weddingId)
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
      event_id: weddingId,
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

  const copyInvitationLink = (token: string) => {
    const link = `${window.location.origin}/wedding-website/jude-and-amor?family=${token}`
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
      const invitationUrl = `${window.location.origin}/wedding-website/jude-and-amor?family=${family.invitation_token}`
      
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
        const invitationUrl = `${window.location.origin}/wedding-website/jude-and-amor?family=${family.invitation_token}`
        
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e05d38] mx-auto mb-4"></div>
        <p className="text-gray-400">Loading families...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with title and actions */}
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-white">Family Management</h3>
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

      {/* Statistics at the top */}
      {families.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#252b3b] border border-gray-700/50 rounded-lg p-4">
            <div className="text-2xl font-bold text-[#e05d38]">{families.length}</div>
            <div className="text-sm text-gray-400">Families</div>
          </div>
          <div className="bg-[#252b3b] border border-gray-700/50 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-500">
              {families.reduce((sum, f) => sum + (f.guests?.length || 0), 0)}
            </div>
            <div className="text-sm text-gray-400">Total Guests</div>
          </div>
          <div className="bg-[#252b3b] border border-gray-700/50 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-500">
              {families.reduce((sum, f) => sum + (f.seats_allocated || 0), 0)}
            </div>
            <div className="text-sm text-gray-400">Seats Allocated</div>
          </div>
          <div className="bg-[#252b3b] border border-gray-700/50 rounded-lg p-4">
            <div className="text-2xl font-bold text-yellow-500">
              {families.filter(f => f.invitation_sent_at).length}
            </div>
            <div className="text-sm text-gray-400">Invitations Sent</div>
          </div>
        </div>
      )}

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
            <h4 className="text-lg font-semibold text-white">Add New Family</h4>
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

      {/* Families Datatable */}
      <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
        {families.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">No families added yet. Create your first family to get started!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1e2433] border-b border-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Family Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Contact Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Seats
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Guests
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {families.map((family) => (
                  <tr key={family.family_id} className="hover:bg-[#1e2433] transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">{family.family_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-400">
                        {family.primary_contact_email || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-300">{family.seats_allocated}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-300">{family.guests?.length || 0}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {family.invitation_sent_at ? (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-400">
                          Sent
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-500/20 text-gray-400">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center space-x-2">
                        {family.invitation_token && (
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => copyInvitationLink(family.invitation_token!)}
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Copy Link
                          </Button>
                        )}
                        
                        {family.primary_contact_email && (
                          <Button 
                            size="sm"
                            variant="ghost"
                            onClick={() => handleSendInvitation(family)}
                            disabled={sendingInvitation === family.family_id}
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            {sendingInvitation === family.family_id ? 'Sending...' : family.invitation_sent_at ? 'Resend' : 'Send'}
                          </Button>
                        )}
                        
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => handleDeleteFamily(family.family_id, family.family_name)}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}