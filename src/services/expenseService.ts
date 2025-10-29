import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

export type VendorExpense = Database['public']['Tables']['vendor_expenses']['Row']
export type VendorExpenseInsert = Database['public']['Tables']['vendor_expenses']['Insert']
export type VendorExpenseUpdate = Database['public']['Tables']['vendor_expenses']['Update']

export type GeneralExpense = Database['public']['Tables']['general_expenses']['Row']
export type GeneralExpenseInsert = Database['public']['Tables']['general_expenses']['Insert']
export type GeneralExpenseUpdate = Database['public']['Tables']['general_expenses']['Update']

export type ExpenseStatus = 'pending' | 'paid' | 'cancelled'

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
  
  async getVendorExpenses(weddingId: string): Promise<VendorExpense[]> {
    const { data, error } = await supabase
      .from('vendor_expenses')
      .select('*')
      .eq('wedding_id', weddingId)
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
  
  async getGeneralExpenses(weddingId: string): Promise<GeneralExpense[]> {
    const { data, error } = await supabase
      .from('general_expenses')
      .select('*')
      .eq('wedding_id', weddingId)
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
  
  async getExpenseSummary(weddingId: string): Promise<ExpenseSummary> {
    const [vendorExpenses, generalExpenses] = await Promise.all([
      this.getVendorExpenses(weddingId),
      this.getGeneralExpenses(weddingId),
    ])

    const totalVendorExpenses = vendorExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
    const totalGeneralExpenses = generalExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)

    const paidAmount = vendorExpenses
      .filter(exp => exp.status === 'paid')
      .reduce((sum, exp) => sum + Number(exp.amount), 0)

    const pendingAmount = vendorExpenses
      .filter(exp => exp.status === 'pending')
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
    weddingId: string,
    callback: (expenses: VendorExpense[]) => void
  ) {
    const subscription = supabase
      .channel(`vendor_expenses:${weddingId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'vendor_expenses',
          filter: `wedding_id=eq.${weddingId}`,
        },
        () => {
          this.getVendorExpenses(weddingId).then(callback)
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }

  // Real-time subscription for general expenses
  subscribeToGeneralExpenses(
    weddingId: string,
    callback: (expenses: GeneralExpense[]) => void
  ) {
    const subscription = supabase
      .channel(`general_expenses:${weddingId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'general_expenses',
          filter: `wedding_id=eq.${weddingId}`,
        },
        () => {
          this.getGeneralExpenses(weddingId).then(callback)
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }
}

export const expenseService = new ExpenseService()
