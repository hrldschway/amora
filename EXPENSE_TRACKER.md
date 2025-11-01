# Wedding Expense Tracker

A comprehensive expense tracking module for managing wedding-related costs.

## Features

### 1. Vendor Expenses
Track expenses that involve vendors or suppliers with contact information.

**Fields:**
- **Title/Service**: Name of the service (e.g., Photography, Catering, Venue)
- **Contact Person**: Full name of the vendor contact
- **Contact Number**: Phone number for the vendor
- **Amount**: Cost in USD
- **Status**: Payment status (Pending, Paid, Cancelled)
- **Notes**: Additional details or contract information

**Features:**
- Create, read, update, and delete vendor expenses
- Update payment status (pending → paid → cancelled)
- Contact information management
- Notes field for contract details

### 2. General Expenses
Track simple expenses that don't require vendor contact information.

**Fields:**
- **Title**: Name of the expense (e.g., Decorations, Transportation, Gifts)
- **Amount**: Cost in USD
- **Notes**: Additional details

**Features:**
- Create, read, update, and delete general expenses
- Simple tracking without vendor details
- Notes field for additional context

### 3. Expense Summary Dashboard

Real-time summary showing:
- **Total Expenses**: Combined vendor and general expenses
- **Vendor Expenses**: Total amount for all vendor-related costs
- **General Expenses**: Total amount for all general costs
- **Paid Amount**: Total of all paid vendor expenses
- **Pending Amount**: Total of all pending vendor expenses
- **Cancelled Amount**: Total of all cancelled vendor expenses
- **Item Counts**: Number of vendor and general expense items

## Database Schema

### vendor_expenses table
```sql
CREATE TABLE vendor_expenses (
    expense_id UUID PRIMARY KEY,
    wedding_id UUID REFERENCES weddings(wedding_id),
    title TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    contact_number TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status TEXT CHECK (status IN ('pending', 'paid', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### general_expenses table
```sql
CREATE TABLE general_expenses (
    expense_id UUID PRIMARY KEY,
    wedding_id UUID REFERENCES weddings(wedding_id),
    title TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

## Usage

### Accessing the Expense Tracker
1. Navigate to the Dashboard
2. Click on "Expense Tracker" button
3. Choose between "Vendor Expenses" or "General Expenses" tabs

### Adding a Vendor Expense
1. Click "+ Add Vendor Expense"
2. Fill in the form:
   - Title/Service
   - Contact Person
   - Contact Number
   - Amount
   - Status (defaults to "Pending")
   - Notes (optional)
3. Click "Add Expense"

### Adding a General Expense
1. Switch to "General Expenses" tab
2. Click "+ Add General Expense"
3. Fill in the form:
   - Title
   - Amount
   - Notes (optional)
4. Click "Add Expense"

### Managing Expenses
- **Edit**: Click "Edit" button on any expense row
- **Delete**: Click "Delete" button (with confirmation)
- **Change Status**: For vendor expenses, use the status dropdown to update payment status

## API Reference

### Expense Service (`expenseService.ts`)

#### Vendor Expenses
```typescript
// Get all vendor expenses for a wedding
getVendorExpenses(weddingId: string): Promise<VendorExpense[]>

// Get a specific vendor expense
getVendorExpenseById(expenseId: string): Promise<VendorExpense | null>

// Create a new vendor expense
createVendorExpense(expense: VendorExpenseInsert): Promise<VendorExpense>

// Update a vendor expense
updateVendorExpense(expenseId: string, updates: VendorExpenseUpdate): Promise<VendorExpense>

// Delete a vendor expense
deleteVendorExpense(expenseId: string): Promise<void>

// Update vendor expense status
updateVendorExpenseStatus(expenseId: string, status: ExpenseStatus): Promise<VendorExpense>
```

#### General Expenses
```typescript
// Get all general expenses for a wedding
getGeneralExpenses(weddingId: string): Promise<GeneralExpense[]>

// Get a specific general expense
getGeneralExpenseById(expenseId: string): Promise<GeneralExpense | null>

// Create a new general expense
createGeneralExpense(expense: GeneralExpenseInsert): Promise<GeneralExpense>

// Update a general expense
updateGeneralExpense(expenseId: string, updates: GeneralExpenseUpdate): Promise<GeneralExpense>

// Delete a general expense
deleteGeneralExpense(expenseId: string): Promise<void>
```

#### Summary
```typescript
// Get expense summary for a wedding
getExpenseSummary(weddingId: string): Promise<ExpenseSummary>
```

## Components

### ExpenseTrackerPage
Main page component that orchestrates the expense tracker functionality.

**Location**: `src/pages/ExpenseTrackerPage.tsx`

### VendorExpenseManager
Manages vendor expenses with full CRUD operations.

**Location**: `src/components/expenses/VendorExpenseManager.tsx`

### GeneralExpenseManager
Manages general expenses with full CRUD operations.

**Location**: `src/components/expenses/GeneralExpenseManager.tsx`

### ExpenseSummaryCard
Displays summary statistics for all expenses.

**Location**: `src/components/expenses/ExpenseSummaryCard.tsx`

## Migration

To set up the expense tracker tables in your Supabase database:

1. Run the migration file:
   ```bash
   supabase migration up
   ```

2. Or manually execute the SQL in:
   ```
   supabase/migrations/20250927000000_create_expense_tables.sql
   ```

## Security

- Row Level Security (RLS) is enabled on both tables
- Current policy allows all operations (should be refined for production)
- Consider adding policies to restrict access based on wedding ownership

## Future Enhancements

- [ ] Budget tracking (set budget limits per category)
- [ ] Expense categories (Photography, Catering, Venue, etc.)
- [ ] Payment reminders for pending expenses
- [ ] Receipt/document uploads
- [ ] Export to CSV/Excel
- [ ] Charts and visualizations
- [ ] Multi-currency support
- [ ] Deposit and payment schedule tracking
- [ ] Integration with accounting software
