import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

export type VendorExpense = Database['public']['Tables']['vendor_expenses']['Row']
export type VendorExpenseInsert = Database['public']['Tables']['vendor_expenses']['Insert']
export type VendorExpenseUpdate = Database['public']['Tables']['vendor_expenses']['Update']

export type GeneralExpense = Database['public']['Tables']['general_expenses']['Row']
export type GeneralExpenseInsert = Database['public']['Tables']['general_expenses']['Insert']
export type GeneralExpenseUpdate = Database['public']['Tables']['general_expenses']['Update']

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
    return this.updateVendorExpense(expenseId, { status })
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

    const paidAmount = vendorExpenses
      .filter(exp => exp.status === 'completed')
      .reduce((sum, exp) => sum + Number(exp.amount), 0)

    const pendingAmount = vendorExpenses
      .filter(exp => exp.status === 'not_started' || exp.status === 'in_progress')
      .reduce((sum, exp) => sum + Number(exp.amount), 0)

    const cancelledAmount = vendorExpenses
      .filter(exp => exp.status === 'cancelled')
      .reduce((sum, exp) => sum + Number(exp.amount), 0)

    return {
      totalVendorExpenses,
      totalGeneralExpenses,
      totalExpenses: totalVendorExpenses + totalGeneralExpenses,
      paidAmount,
      pendingAmount,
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
}

export const expenseService = new ExpenseService()
