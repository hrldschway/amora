# Payment System Implementation

## Overview
Created a unified payment tracking system that works for both vendor and general expenses, with automatic status updates based on payment records.

## Database Schema

### Tables Created

#### expense_payments
A unified table for tracking payments for both vendor and general expenses.

**Columns:**
- `payment_id` (UUID, Primary Key) - Unique payment identifier
- `expense_id` (UUID, Not Null) - References either vendor_expenses or general_expenses
- `expense_type` (TEXT, Not Null) - Either 'vendor' or 'general'
- `amount` (DECIMAL(10,2), Not Null) - Payment amount (must be > 0)
- `payment_date` (DATE, Not Null) - Date of payment (defaults to current date)
- `payment_method` (TEXT, Not Null) - Payment method:
  - cash
  - credit_card
  - debit_card
  - bank_transfer
  - check
  - upi
  - other
- `notes` (TEXT, Nullable) - Optional payment notes
- `created_at` (TIMESTAMPTZ) - Record creation timestamp
- `updated_at` (TIMESTAMPTZ) - Last update timestamp

**Indexes:**
- Primary key on `payment_id`
- Index on `expense_id` for faster lookups
- Index on `expense_type` for filtering
- Index on `payment_date` for date-based queries

**Row Level Security (RLS):**
- Users can only view/insert/update/delete payments for expenses in their events
- Policies check through `user_events` junction table

**Triggers:**
- `expense_payments_updated_at` - Updates `updated_at` timestamp on changes
- `update_expense_status_after_payment_insert` - Auto-updates expense status after payment insert
- `update_expense_status_after_payment_update` - Auto-updates expense status after payment update
- `update_expense_status_after_payment_delete` - Auto-updates expense status after payment deletion

### Tables Modified

#### general_expenses
Added status tracking to match vendor_expenses functionality.

**New Column:**
- `status` (TEXT, Default: 'pending') - Payment status:
  - pending - No payments made
  - partial - Some payments made, balance remaining
  - paid - Fully paid

## Automatic Status Updates

The system automatically updates expense status based on payment records:

```
Total Payment vs Expense Amount:
- Payment >= Total Amount → status = 'paid'
- Payment > 0 and < Total → status = 'partial'
- Payment = 0 → status = 'pending'
```

This happens automatically through database triggers whenever:
- A new payment is added
- An existing payment is updated
- A payment is deleted

## API Service Methods

### Payment Operations (expenseService)

```typescript
// Get all payments for an expense
getPaymentsByExpense(expenseId: string, expenseType: 'vendor' | 'general'): Promise<ExpensePayment[]>

// Create a new payment
createPayment(payment: ExpensePaymentInsert): Promise<ExpensePayment>

// Update an existing payment
updatePayment(paymentId: string, payment: ExpensePaymentUpdate): Promise<ExpensePayment>

// Delete a payment
deletePayment(paymentId: string): Promise<void>

// Get payment summary
getPaymentSummary(expenseId: string, expenseType: 'vendor' | 'general'): Promise<{ totalPaid: number, paymentCount: number }>

// Subscribe to real-time payment updates
subscribeToPayments(expenseId: string, expenseType: 'vendor' | 'general', callback: (payments: ExpensePayment[]) => void): () => void
```

## UI Components

### VendorExpenseDetailsPage
A dedicated page for viewing vendor expense details and managing payments.

**Features:**
- Displays expense summary (Total, Paid, Balance)
- Shows vendor contact information
- Lists all payment transactions in a table
- Add Payment modal with form
- Delete payment functionality
- Automatic balance calculation
- Color-coded status (green for paid, orange for pending)

**Route:** `/expenses/vendor/:expenseId`

**Navigation:** Click the "View" icon in the Vendor Expense table

### Future: GeneralExpenseDetailsPage
Similar page can be created for general expenses using the same payment system.

## TypeScript Types

```typescript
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

export type ExpenseStatus = 'pending' | 'partial' | 'paid'
```

## Migration File
`supabase/migrations/20251029000001_add_payments_and_status.sql`

This migration:
1. Adds `status` column to `general_expenses` table
2. Creates `expense_payments` table with all constraints and indexes
3. Enables RLS on `expense_payments`
4. Creates RLS policies for secure access
5. Creates triggers for automatic status updates
6. Creates functions for status calculation logic

## Usage Example

```typescript
// Adding a payment to a vendor expense
await expenseService.createPayment({
  expense_id: 'vendor-expense-id',
  expense_type: 'vendor',
  amount: 5000.00,
  payment_date: '2025-10-29',
  payment_method: 'bank_transfer',
  notes: 'First installment'
})

// The vendor_expenses.status will automatically update to:
// - 'partial' if this is less than total_amount
// - 'paid' if this equals or exceeds total_amount

// Getting payment summary
const { totalPaid, paymentCount } = await expenseService.getPaymentSummary(
  'vendor-expense-id',
  'vendor'
)

// Subscribing to payment changes
const unsubscribe = expenseService.subscribeToPayments(
  'vendor-expense-id',
  'vendor',
  (payments) => {
    console.log('Payments updated:', payments)
  }
)

// Clean up subscription
unsubscribe()
```

## Benefits

1. **Unified System** - One table handles payments for both expense types
2. **Automatic Updates** - Status updates automatically when payments change
3. **Full Audit Trail** - Track all payments with dates, methods, and notes
4. **Partial Payments** - Support for installment payments
5. **Flexible Payment Methods** - Support for 7 different payment methods
6. **Real-time Updates** - Subscribe to payment changes
7. **Secure** - RLS policies ensure users only see their own data
8. **Data Integrity** - Constraints ensure valid payment amounts and types
