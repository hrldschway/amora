import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { expenseService, type VendorExpense, type ExpensePayment } from '@/services/expenseService'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Alert } from '@/components/ui/Alert'
import { formatCurrency } from '@/lib/currency'
import { format } from 'date-fns'

export function VendorExpenseDetailsPage() {
  const { expenseId } = useParams<{ expenseId: string }>()
  const navigate = useNavigate()
  const [expense, setExpense] = useState<VendorExpense | null>(null)
  const [payments, setPayments] = useState<ExpensePayment[]>([])
  const [loading, setLoading] = useState(true)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [paymentData, setPaymentData] = useState({
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'cash' as const,
    notes: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (expenseId) {
      loadData()
    }
  }, [expenseId])

  const loadData = async () => {
    if (!expenseId) return

    try {
      setLoading(true)
      setError(null)

      // Load expense details
      const expenseData = await expenseService.getVendorExpenseById(expenseId)
      if (!expenseData) {
        throw new Error('Expense not found')
      }
      setExpense(expenseData)

      // Load payments
      const paymentsData = await expenseService.getPaymentsByExpense(expenseId, 'vendor')
      setPayments(paymentsData)
    } catch (err: any) {
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!expenseId) return

    setSubmitting(true)
    setError(null)

    try {
      const amount = parseFloat(paymentData.amount)
      if (isNaN(amount) || amount <= 0) {
        throw new Error('Please enter a valid amount')
      }

      await expenseService.createPayment({
        expense_id: expenseId,
        expense_type: 'vendor',
        amount,
        payment_date: paymentData.payment_date,
        payment_method: paymentData.payment_method,
        notes: paymentData.notes || null,
      })

      // Reset form
      setPaymentData({
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'cash',
        notes: '',
      })
      setShowPaymentForm(false)

      // Reload data
      await loadData()
    } catch (err: any) {
      setError(err.message || 'Failed to add payment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm('Are you sure you want to delete this payment?')) return

    try {
      await expenseService.deletePayment(paymentId)
      await loadData()
    } catch (err: any) {
      setError(err.message || 'Failed to delete payment')
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  if (!expense) {
    return (
      <DashboardLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert type="error">Expense not found</Alert>
        </div>
      </DashboardLayout>
    )
  }

  const totalPaid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0)
  const balance = Number(expense.amount) - totalPaid
  const isPaid = balance <= 0

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{expense.title}</h1>
            <p className="text-gray-400 mt-1">Vendor Expense Details</p>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate('/expenses')}
          >
            ← Back to Expenses
          </Button>
        </div>

        {error && (
          <Alert type="error" className="mb-6">
            {error}
          </Alert>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 p-6">
            <div className="text-sm font-medium text-gray-400 mb-2">Total Amount</div>
            <div className="text-2xl font-bold text-white">
              {formatCurrency(Number(expense.amount))}
            </div>
          </div>

          <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 p-6">
            <div className="text-sm font-medium text-gray-400 mb-2">Amount Paid</div>
            <div className="text-2xl font-bold text-green-400">
              {formatCurrency(totalPaid)}
            </div>
          </div>

          <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 p-6">
            <div className="text-sm font-medium text-gray-400 mb-2">Balance</div>
            <div className={`text-2xl font-bold ${isPaid ? 'text-green-400' : 'text-[#e05d38]'}`}>
              {formatCurrency(balance)}
            </div>
          </div>
        </div>

        {/* Vendor Contact Info */}
        <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(expense as any).company && (
              <div>
                <span className="text-sm font-medium text-gray-400">Company:</span>
                <p className="text-white mt-1">{(expense as any).company}</p>
              </div>
            )}
            <div>
              <span className="text-sm font-medium text-gray-400">Contact Person:</span>
              <p className="text-white mt-1">{expense.contact_person}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-400">Contact Number:</span>
              <p className="text-white mt-1">{expense.contact_number}</p>
            </div>
            {expense.notes && (
              <div className="md:col-span-2">
                <span className="text-sm font-medium text-gray-400">Notes:</span>
                <p className="text-white mt-1">{expense.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Payments Section */}
        <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Payment Transactions</h2>
            <Button onClick={() => setShowPaymentForm(true)}>
              Add Payment
            </Button>
          </div>

          {payments.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              No payments recorded yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700/50">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Amount</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Method</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Notes</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.payment_id} className="border-b border-gray-700/50 hover:bg-[#2a303e]">
                      <td className="py-3 px-4 text-white">
                        {format(new Date(payment.payment_date), 'MMM dd, yyyy')}
                      </td>
                      <td className="py-3 px-4 text-white font-medium">
                        {formatCurrency(Number(payment.amount))}
                      </td>
                      <td className="py-3 px-4 text-white capitalize">
                        {payment.payment_method.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-gray-400">
                        {payment.notes || '-'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeletePayment(payment.payment_id)}
                          className="text-red-400 hover:text-red-300"
                          title="Delete Payment"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add Payment Modal */}
        <Modal
          isOpen={showPaymentForm}
          onClose={() => setShowPaymentForm(false)}
          title="Add Payment"
        >
          <form onSubmit={handleAddPayment} className="space-y-4">
            <Input
              label="Amount"
              type="number"
              step="0.01"
              value={paymentData.amount}
              onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
              required
            />

            <Input
              label="Payment Date"
              type="date"
              value={paymentData.payment_date}
              onChange={(e) => setPaymentData({ ...paymentData, payment_date: e.target.value })}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Payment Method
              </label>
              <select
                value={paymentData.payment_method}
                onChange={(e) => setPaymentData({ ...paymentData, payment_method: e.target.value as any })}
                className="w-full px-4 py-2 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
                required
              >
                <option value="cash">Cash</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="check">Check</option>
                <option value="upi">UPI</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Notes (Optional)
              </label>
              <textarea
                value={paymentData.notes}
                onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 bg-[#1a1f2e] border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-[#e05d38] focus:border-transparent"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowPaymentForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Payment'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
