import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

export type VendorExpense = Database['public']['Tables']['vendor_expenses']['Row']
export type VendorExpenseInsert = Database['public']['Tables']['vendor_expenses']['Insert']
export type VendorExpenseUpdate = Database['public']['Tables']['vendor_expenses']['Update']

export type GeneralExpense = Database['public']['Tables']['general_expenses']['Row']
export type GeneralExpenseInsert = Database['public']['Tables']['general_expenses']['Insert']
export type GeneralExpenseUpdate = Database['public']['Tables']['general_expenses']['Update']

export type ExpensePayment = {
  payment_id: string
  expense_id: string
  expense_type: 'vendor' | 'general'
  amount: number
  payment_date: string
  payment_method: 'cash' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'check' | 'upi' | 'other'
  notes: string | null
  created_at: string
  updated_at: string
}

export type ExpensePaymentInsert = Omit<ExpensePayment, 'payment_id' | 'created_at' | 'updated_at'>
export type ExpensePaymentUpdate = Partial<ExpensePaymentInsert>

export type ExpenseStatus = 'not_started' | 'in_progress' | 'completed' | 'cancelled'

export interface ExpenseSummary {
  totalVendorExpenses: number
  totalGeneralExpenses: number
  totalExpenses: number
  paidAmount: number
  pendingAmount: number
  cancelledAmount: number
  vendorCount: number
  generalCount: number
}

class ExpenseService {
  // ============ Vendor Expenses ============
  
  async getVendorExpenses(eventId: string): Promise<VendorExpense[]> {
    const { data, error } = await supabase
      .from('vendor_expenses')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  async getVendorExpensesWithBalance(eventId: string): Promise<(VendorExpense & { balance: number })[]> {
    const expenses = await this.getVendorExpenses(eventId)
    
    // Get payment summaries for all expenses
    const expensesWithBalance = await Promise.all(
      expenses.map(async (expense) => {
        const { totalPaid } = await this.getPaymentSummary(expense.expense_id, 'vendor')
        const balance = Number(expense.amount) - totalPaid
        return { ...expense, balance }
      })
    )

    return expensesWithBalance
  }

  async getVendorExpenseById(expenseId: string): Promise<VendorExpense | null> {
    const { data, error } = await supabase
      .from('vendor_expenses')
      .select('*')
      .eq('expense_id', expenseId)
      .single()

    if (error) throw error
    return data
  }

  async createVendorExpense(expense: VendorExpenseInsert): Promise<VendorExpense> {
    const { data, error } = await supabase
      .from('vendor_expenses')
      .insert(expense)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async updateVendorExpense(
    expenseId: string,
    updates: VendorExpenseUpdate
  ): Promise<VendorExpense> {
    const { data, error } = await supabase
      .from('vendor_expenses')
      .update(updates)
      .eq('expense_id', expenseId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async deleteVendorExpense(expenseId: string): Promise<void> {
    const { error } = await supabase
      .from('vendor_expenses')
      .delete()
      .eq('expense_id', expenseId)

    if (error) throw error
  }

  async updateVendorExpenseStatus(
    expenseId: string,
    status: ExpenseStatus
  ): Promise<VendorExpense> {
    return this.updateVendorExpense(expenseId, { status: status as any })
  }

  // ============ General Expenses ============
  
  async getGeneralExpenses(eventId: string): Promise<GeneralExpense[]> {
    const { data, error } = await supabase
      .from('general_expenses')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  async getGeneralExpensesWithBalance(eventId: string): Promise<(GeneralExpense & { balance: number })[]> {
    const expenses = await this.getGeneralExpenses(eventId)
    
    // Get payment summaries for all expenses
    const expensesWithBalance = await Promise.all(
      expenses.map(async (expense) => {
        const { totalPaid } = await this.getPaymentSummary(expense.expense_id, 'general')
        const balance = Number(expense.amount) - totalPaid
        return { ...expense, balance }
      })
    )

    return expensesWithBalance
  }

  async getGeneralExpenseById(expenseId: string): Promise<GeneralExpense | null> {
    const { data, error } = await supabase
      .from('general_expenses')
      .select('*')
      .eq('expense_id', expenseId)
      .single()

    if (error) throw error
    return data
  }

  async createGeneralExpense(expense: GeneralExpenseInsert): Promise<GeneralExpense> {
    const { data, error } = await supabase
      .from('general_expenses')
      .insert(expense)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async updateGeneralExpense(
    expenseId: string,
    updates: GeneralExpenseUpdate
  ): Promise<GeneralExpense> {
    const { data, error } = await supabase
      .from('general_expenses')
      .update(updates)
      .eq('expense_id', expenseId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async deleteGeneralExpense(expenseId: string): Promise<void> {
    const { error } = await supabase
      .from('general_expenses')
      .delete()
      .eq('expense_id', expenseId)

    if (error) throw error
  }

  // ============ Summary & Analytics ============
  
  async getExpenseSummary(eventId: string): Promise<ExpenseSummary> {
    const [vendorExpenses, generalExpenses] = await Promise.all([
      this.getVendorExpenses(eventId),
      this.getGeneralExpenses(eventId),
    ])

    const totalVendorExpenses = vendorExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
    const totalGeneralExpenses = generalExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)

    // Calculate total payments made (vendor + general)
    let totalPaidAmount = 0
    let totalBalance = 0
    
    // Calculate vendor expense payments and balances
    for (const expense of vendorExpenses) {
      if (expense.status !== 'cancelled') {
        const { totalPaid } = await this.getPaymentSummary(expense.expense_id, 'vendor')
        totalPaidAmount += totalPaid
        totalBalance += Number(expense.amount) - totalPaid
      }
    }
    
    // Calculate general expense payments and balances
    for (const expense of generalExpenses) {
      const status = (expense as any).status
      if (status !== 'cancelled') {
        const { totalPaid } = await this.getPaymentSummary(expense.expense_id, 'general')
        totalPaidAmount += totalPaid
        totalBalance += Number(expense.amount) - totalPaid
      }
    }

    const cancelledAmount = 
      vendorExpenses
        .filter(exp => exp.status === 'cancelled')
        .reduce((sum, exp) => sum + Number(exp.amount), 0) +
      generalExpenses
        .filter(exp => (exp as any).status === 'cancelled')
        .reduce((sum, exp) => sum + Number(exp.amount), 0)

    return {
      totalVendorExpenses,
      totalGeneralExpenses,
      totalExpenses: totalVendorExpenses + totalGeneralExpenses,
      paidAmount: totalPaidAmount,
      pendingAmount: totalBalance,
      cancelledAmount,
      vendorCount: vendorExpenses.length,
      generalCount: generalExpenses.length,
    }
  }

  // Real-time subscription for vendor expenses
  subscribeToVendorExpenses(
    eventId: string,
    callback: (expenses: VendorExpense[]) => void
  ) {
    const subscription = supabase
      .channel(`vendor_expenses:${eventId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'vendor_expenses',
          filter: `event_id=eq.${eventId}`,
        },
        () => {
          this.getVendorExpenses(eventId).then(callback)
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }

  // Real-time subscription for general expenses
  subscribeToGeneralExpenses(
    eventId: string,
    callback: (expenses: GeneralExpense[]) => void
  ) {
    const subscription = supabase
      .channel(`general_expenses:${eventId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'general_expenses',
          filter: `event_id=eq.${eventId}`,
        },
        () => {
          this.getGeneralExpenses(eventId).then(callback)
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }

  // ============ Expense Payments ============
  
  async getPaymentsByExpense(
    expenseId: string,
    expenseType: 'vendor' | 'general'
  ): Promise<ExpensePayment[]> {
    const { data, error } = await supabase
      .from('expense_payments' as any)
      .select('*')
      .eq('expense_id', expenseId)
      .eq('expense_type', expenseType)
      .order('payment_date', { ascending: false })

    if (error) throw error
    return (data || []) as unknown as ExpensePayment[]
  }

  async createPayment(payment: ExpensePaymentInsert): Promise<ExpensePayment> {
    const { data, error } = await supabase
      .from('expense_payments' as any)
      .insert(payment)
      .select()
      .single()

    if (error) throw error
    return data as unknown as ExpensePayment
  }

  async updatePayment(
    paymentId: string,
    payment: ExpensePaymentUpdate
  ): Promise<ExpensePayment> {
    const { data, error } = await supabase
      .from('expense_payments' as any)
      .update(payment)
      .eq('payment_id', paymentId)
      .select()
      .single()

    if (error) throw error
    return data as unknown as ExpensePayment
  }

  async deletePayment(paymentId: string): Promise<void> {
    const { error } = await supabase
      .from('expense_payments' as any)
      .delete()
      .eq('payment_id', paymentId)

    if (error) throw error
  }

  async getPaymentSummary(
    expenseId: string,
    expenseType: 'vendor' | 'general'
  ): Promise<{ totalPaid: number; paymentCount: number }> {
    const payments = await this.getPaymentsByExpense(expenseId, expenseType)
    
    const totalPaid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0)
    const paymentCount = payments.length

    return { totalPaid, paymentCount }
  }

  subscribeToPayments(
    expenseId: string,
    expenseType: 'vendor' | 'general',
    callback: (payments: ExpensePayment[]) => void
  ) {
    const subscription = supabase
      .channel(`expense_payments:${expenseId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'expense_payments',
          filter: `expense_id=eq.${expenseId}`,
        },
        () => {
          this.getPaymentsByExpense(expenseId, expenseType).then(callback)
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }
}

export const expenseService = new ExpenseService()

