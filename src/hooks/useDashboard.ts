import { useState, useEffect } from 'react'
import { dashboardService, type DashboardStats } from '@/services/dashboardService'

export function useDashboard(weddingId?: string) {
  const [stats, setStats] = useState<DashboardStats>({
    totalInvitations: 0,
    confirmedRsvps: 0,
    pendingRsvps: 0,
    declinedRsvps: 0,
    totalGuests: 0,
    attendingGuests: 0,
    notAttendingGuests: 0,
    totalExpenses: 0,
    totalPaid: 0
  })
  const [recentRsvps, setRecentRsvps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [dashboardStats, recentRsvpsData] = await Promise.all([
        dashboardService.getDashboardStats(weddingId),
        dashboardService.getRecentRsvps(10, weddingId)
      ])

      setStats(dashboardStats)
      setRecentRsvps(recentRsvpsData)
    } catch (err) {
      setError('Failed to load dashboard data')
      console.error('Dashboard error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [weddingId])

  return {
    stats,
    recentRsvps,
    loading,
    error,
    refresh: loadDashboardData
  }
}