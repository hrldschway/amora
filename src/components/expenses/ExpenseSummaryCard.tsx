import type { ExpenseSummary } from '@/services/expenseService'

interface ExpenseSummaryCardProps {
  summary: ExpenseSummary
}

export function ExpenseSummaryCard({ summary }: ExpenseSummaryCardProps) {
  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const stats = [
    {
      label: 'Total Expenses',
      value: formatCurrency(summary.totalExpenses),
      subtext: `${summary.vendorCount + summary.generalCount} items`,
      color: 'text-white',
      bgColor: 'bg-[#252b3b]',
      borderColor: 'border-gray-700/50',
    },
    {
      label: 'Vendor Expenses',
      value: formatCurrency(summary.totalVendorExpenses),
      subtext: `${summary.vendorCount} vendors`,
      color: 'text-blue-400',
      bgColor: 'bg-[#252b3b]',
      borderColor: 'border-blue-500/20',
    },
    {
      label: 'General Expenses',
      value: formatCurrency(summary.totalGeneralExpenses),
      subtext: `${summary.generalCount} items`,
      color: 'text-purple-400',
      bgColor: 'bg-[#252b3b]',
      borderColor: 'border-purple-500/20',
    },
    {
      label: 'Paid',
      value: formatCurrency(summary.paidAmount),
      subtext: 'Completed payments',
      color: 'text-green-400',
      bgColor: 'bg-[#252b3b]',
      borderColor: 'border-green-500/20',
    },
    {
      label: 'Pending',
      value: formatCurrency(summary.pendingAmount),
      subtext: 'Outstanding',
      color: 'text-yellow-400',
      bgColor: 'bg-[#252b3b]',
      borderColor: 'border-yellow-500/20',
    },
    {
      label: 'Cancelled',
      value: formatCurrency(summary.cancelledAmount),
      subtext: 'Not proceeding',
      color: 'text-gray-400',
      bgColor: 'bg-[#252b3b]',
      borderColor: 'border-gray-700/50',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`${stat.bgColor} rounded-lg p-4 border ${stat.borderColor}`}
        >
          <p className="text-xs font-medium text-gray-400 mb-1">{stat.label}</p>
          <p className={`text-2xl font-bold ${stat.color} mb-1`}>{stat.value}</p>
          <p className="text-xs text-gray-500">{stat.subtext}</p>
        </div>
      ))}
    </div>
  )
}
