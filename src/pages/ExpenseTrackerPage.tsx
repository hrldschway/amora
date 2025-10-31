import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEvent } from '@/contexts/EventContext'
import { expenseService, type VendorExpense, type GeneralExpense, type ExpenseSummary } from '@/services/expenseService'
import { VendorExpenseManager } from '@/components/expenses/VendorExpenseManager'
import { GeneralExpenseManager } from '@/components/expenses/GeneralExpenseManager'
import { ExpenseSummaryCard } from '@/components/expenses/ExpenseSummaryCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

export function ExpenseTrackerPage() {
  const navigate = useNavigate()
  const { currentEvent, loading: eventLoading } = useEvent()
  const [activeTab, setActiveTab] = useState<'vendor' | 'general'>('vendor')
  const [vendorExpenses, setVendorExpenses] = useState<(VendorExpense & { balance: number })[]>([])
  const [generalExpenses, setGeneralExpenses] = useState<(GeneralExpense & { balance: number })[]>([])
  const [summary, setSummary] = useState<ExpenseSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (currentEvent) {
      loadData()
    } else if (!eventLoading) {
      // Event loading done but no event selected
      setLoading(false)
    }
  }, [currentEvent, eventLoading])

  const loadData = async () => {
    if (!currentEvent) return

    try {
      setLoading(true)
      setError(null)

      const [vendor, general, summaryData] = await Promise.all([
        expenseService.getVendorExpensesWithBalance(currentEvent.event_id),
        expenseService.getGeneralExpensesWithBalance(currentEvent.event_id),
        expenseService.getExpenseSummary(currentEvent.event_id),
      ])

      setVendorExpenses(vendor)
      setGeneralExpenses(general)
      setSummary(summaryData)
    } catch (err) {
      setError('Failed to load expenses')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (eventLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  if (!currentEvent) {
    return (
      <DashboardLayout>
        <div className="p-8">
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-400">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>Please select or create an event first before managing expenses.</span>
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Expense Tracker</h1>
          <p className="text-gray-400">
            Manage your wedding expenses and track vendor payments
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <span className="text-red-400">{error}</span>
          </div>
        )}

        {/* Summary Cards */}
        {summary && <ExpenseSummaryCard summary={summary} />}

        {/* Tab Navigation */}
        <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 mb-6 overflow-hidden">
          <div className="flex border-b border-gray-700/50">
            <button
              onClick={() => setActiveTab('vendor')}
              className={`px-6 py-4 text-sm font-medium transition-colors flex-1 ${
                activeTab === 'vendor'
                  ? 'bg-[#e05d38] text-white'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-[#2a303e]'
              }`}
            >
              Vendor Expenses
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-700">
                {vendorExpenses.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('general')}
              className={`px-6 py-4 text-sm font-medium transition-colors flex-1 ${
                activeTab === 'general'
                  ? 'bg-[#e05d38] text-white'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-[#2a303e]'
              }`}
            >
              General Expenses
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-700">
                {generalExpenses.length}
              </span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-[#252b3b] rounded-lg border border-gray-700/50">
          {activeTab === 'vendor' ? (
            <VendorExpenseManager
              eventId={currentEvent.event_id}
              expenses={vendorExpenses}
              onUpdate={loadData}
              onViewDetails={(expenseId) => navigate(`/expenses/vendor/${expenseId}`)}
            />
          ) : (
            <GeneralExpenseManager
              eventId={currentEvent.event_id}
              expenses={generalExpenses}
              onUpdate={loadData}
              onViewDetails={(expenseId) => navigate(`/expenses/general/${expenseId}`)}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
