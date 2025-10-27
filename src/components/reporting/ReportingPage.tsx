import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { Button, Card, CardHeader, CardContent, Alert, LoadingSpinner } from '@/components/ui'
import { format } from 'date-fns'

interface WeddingStats {
  wedding: any
  totalFamilies: number
  totalGuests: number
  totalSeatsAllocated: number
  rsvpCount: number
  confirmedAttending: number
  notAttending: number
  pendingRsvps: number
  responseRate: number
  dietaryRestrictions: { [key: string]: number }
  ageGroups: { adults: number; children: number; infants: number }
}

export function ReportingPage() {
  const navigate = useNavigate()
  const { weddingId } = useParams<{ weddingId: string }>()
  const [stats, setStats] = useState<WeddingStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (weddingId) {
      fetchStats()
    }
  }, [weddingId])

  const fetchStats = async () => {
    if (!weddingId) return
    
    setLoading(true)
    setError(null)

    try {
      // Fetch wedding details
      const { data: wedding } = await supabase
        .from('weddings')
        .select('*')
        .eq('wedding_id', weddingId)
        .single()

      // Fetch families with guests and RSVPs
      const { data: families } = await supabase
        .from('families')
        .select(`
          *,
          guests (*),
          rsvps (*)
        `)
        .eq('wedding_id', weddingId)

      if (!families) {
        setError('Failed to load statistics')
        setLoading(false)
        return
      }

      const totalFamilies = families.length
      const totalGuests = families.reduce((sum, f: any) => sum + (f.guests?.length || 0), 0)
      const totalSeatsAllocated = families.reduce((sum, f: any) => sum + (f.seats_allocated || 0), 0)
      
      const familiesWithRsvp = families.filter((f: any) => f.rsvps && f.rsvps.length > 0)
      const rsvpCount = familiesWithRsvp.length
      
      const confirmedAttending = familiesWithRsvp.reduce((sum, f: any) => 
        sum + (f.rsvps[0]?.total_attending || 0), 0
      )
      
      const notAttending = familiesWithRsvp.filter((f: any) => 
        f.rsvps[0]?.total_attending === 0
      ).length
      
      const pendingRsvps = totalFamilies - rsvpCount
      const responseRate = totalFamilies > 0 ? (rsvpCount / totalFamilies) * 100 : 0

      // Aggregate dietary restrictions
      const dietaryRestrictions: { [key: string]: number } = {}
      const allGuests = families.flatMap((f: any) => f.guests || [])
      
      allGuests.forEach((guest: any) => {
        if (guest.dietary_restrictions && guest.dietary_restrictions.length > 0) {
          guest.dietary_restrictions.forEach((restriction: string) => {
            dietaryRestrictions[restriction] = (dietaryRestrictions[restriction] || 0) + 1
          })
        }
      })

      // Count age groups
      const ageGroups = {
        adults: allGuests.filter((g: any) => g.age_group === 'adult').length,
        children: allGuests.filter((g: any) => g.age_group === 'child').length,
        infants: allGuests.filter((g: any) => g.age_group === 'infant').length,
      }

      setStats({
        wedding,
        totalFamilies,
        totalGuests,
        totalSeatsAllocated,
        rsvpCount,
        confirmedAttending,
        notAttending,
        pendingRsvps,
        responseRate,
        dietaryRestrictions,
        ageGroups,
      })
    } catch (err) {
      console.error('Error fetching stats:', err)
      setError('Failed to load statistics')
    } finally {
      setLoading(false)
    }
  }

  const exportToCSV = async (type: 'guests' | 'rsvps' | 'dietary') => {
    if (!weddingId) return
    
    try {
      let csvContent = ''
      let filename = ''

      if (type === 'guests') {
        // Export guest list
        const { data: families } = await supabase
          .from('families')
          .select(`
            family_name,
            primary_contact_email,
            seats_allocated,
            guests (
              first_name,
              last_name,
              email,
              phone,
              age_group,
              is_family_head
            )
          `)
          .eq('wedding_id', weddingId)

        csvContent = 'Family Name,Guest First Name,Guest Last Name,Email,Phone,Age Group,Is Family Head,Seats Allocated\n'
        
        families?.forEach((family: any) => {
          family.guests?.forEach((guest: any) => {
            csvContent += `"${family.family_name}","${guest.first_name}","${guest.last_name}","${guest.email || ''}","${guest.phone || ''}","${guest.age_group}","${guest.is_family_head}","${family.seats_allocated}"\n`
          })
        })

        filename = `guest-list-${format(new Date(), 'yyyy-MM-dd')}.csv`
      } else if (type === 'rsvps') {
        // Export RSVP responses
        const { data: rsvps } = await supabase
          .from('rsvps')
          .select(`
            *,
            families (
              family_name,
              primary_contact_email
            )
          `)
          .eq('families.wedding_id', weddingId)

        csvContent = 'Family Name,Email,Total Attending,Submitted At,Dietary Notes,Accessibility Needs,Additional Comments\n'
        
        rsvps?.forEach((rsvp: any) => {
          const family = rsvp.families || {}
          csvContent += `"${family.family_name || ''}","${family.primary_contact_email || ''}","${rsvp.total_attending}","${format(new Date(rsvp.submitted_at), 'yyyy-MM-dd HH:mm')}","${rsvp.dietary_notes || ''}","${rsvp.accessibility_needs || ''}","${rsvp.additional_comments || ''}"\n`
        })

        filename = `rsvp-responses-${format(new Date(), 'yyyy-MM-dd')}.csv`
      } else if (type === 'dietary') {
        // Export dietary requirements summary
        if (!stats) return

        csvContent = 'Dietary Restriction,Count\n'
        
        Object.entries(stats.dietaryRestrictions).forEach(([restriction, count]) => {
          csvContent += `"${restriction}","${count}"\n`
        })

        filename = `dietary-requirements-${format(new Date(), 'yyyy-MM-dd')}.csv`
      }

      // Create and download the CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('Error exporting CSV:', err)
      setError('Failed to export CSV file')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="max-w-7xl mx-auto py-6 px-4">
        <Alert variant="error">{error || 'Failed to load statistics'}</Alert>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-xl font-serif font-semibold text-gray-900 hover:text-primary-600 transition-colors"
              >
                Wedding E-Invitations
              </button>
              <div className="ml-6 text-sm text-gray-500">
                <span>Reports & Analytics</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-serif font-bold text-gray-900">{stats.wedding?.couple_name}</h1>
          <p className="text-lg text-gray-600">
            {format(new Date(stats.wedding?.wedding_date), 'MMMM d, yyyy')}
          </p>
        </div>

        {/* Export Buttons */}
        <div className="mb-6 flex space-x-3">
          <Button onClick={() => exportToCSV('guests')} variant="outline">
            Export Guest List (CSV)
          </Button>
          <Button onClick={() => exportToCSV('rsvps')} variant="outline">
            Export RSVP Responses (CSV)
          </Button>
          <Button onClick={() => exportToCSV('dietary')} variant="outline">
            Export Dietary Requirements (CSV)
          </Button>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-600">{stats.totalFamilies}</div>
                <div className="text-sm text-gray-600 mt-2">Total Families</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600">{stats.totalGuests}</div>
                <div className="text-sm text-gray-600 mt-2">Total Guests</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600">{stats.rsvpCount}</div>
                <div className="text-sm text-gray-600 mt-2">RSVPs Received</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600">{stats.confirmedAttending}</div>
                <div className="text-sm text-gray-600 mt-2">Guests Attending</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Response Rate */}
        <Card className="mb-6">
          <CardHeader>
            <h3 className="text-lg font-semibold">RSVP Response Rate</h3>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">
                {stats.rsvpCount} of {stats.totalFamilies} families responded
              </span>
              <span className="text-sm font-medium">{stats.responseRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-green-600 h-4 rounded-full transition-all duration-300"
                style={{ width: `${stats.responseRate}%` }}
              ></div>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.rsvpCount}</div>
                <div className="text-xs text-gray-600">Responded</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingRsvps}</div>
                <div className="text-xs text-gray-600">Pending</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{stats.notAttending}</div>
                <div className="text-xs text-gray-600">Not Attending</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Age Groups & Capacity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Guest Demographics</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Adults</span>
                  <span className="font-medium text-lg">{stats.ageGroups.adults}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Children</span>
                  <span className="font-medium text-lg">{stats.ageGroups.children}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Infants</span>
                  <span className="font-medium text-lg">{stats.ageGroups.infants}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Venue Capacity</h3>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">
                  {stats.confirmedAttending} of {stats.wedding?.max_capacity || stats.totalSeatsAllocated} capacity
                </span>
                <span className="text-sm font-medium">
                  {((stats.confirmedAttending / (stats.wedding?.max_capacity || stats.totalSeatsAllocated)) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className={`h-4 rounded-full transition-all duration-300 ${
                    stats.confirmedAttending > (stats.wedding?.max_capacity || stats.totalSeatsAllocated)
                      ? 'bg-red-600'
                      : 'bg-blue-600'
                  }`}
                  style={{
                    width: `${Math.min(
                      (stats.confirmedAttending / (stats.wedding?.max_capacity || stats.totalSeatsAllocated)) * 100,
                      100
                    )}%`,
                  }}
                ></div>
              </div>
              <div className="mt-4 text-sm text-gray-600">
                <p>Seats Allocated: {stats.totalSeatsAllocated}</p>
                <p>Confirmed Attending: {stats.confirmedAttending}</p>
                <p>Available: {(stats.wedding?.max_capacity || stats.totalSeatsAllocated) - stats.confirmedAttending}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dietary Restrictions */}
        {Object.keys(stats.dietaryRestrictions).length > 0 && (
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Dietary Requirements Summary</h3>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Object.entries(stats.dietaryRestrictions).map(([restriction, count]) => (
                  <div key={restriction} className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-2xl font-bold text-primary-600">{count}</div>
                    <div className="text-sm text-gray-600">{restriction}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
