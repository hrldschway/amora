-- Update vendor_expense_status enum is already defined with: 'not_started', 'in_progress', 'completed', 'cancelled'
-- We'll use: not_started (no payments), in_progress (partial payment), completed (fully paid)

-- Add status column to general_expenses table using the same enum
ALTER TABLE general_expenses 
ADD COLUMN IF NOT EXISTS status vendor_expense_status DEFAULT 'not_started';

-- Create expense_payments table for tracking payments on both vendor and general expenses
CREATE TABLE IF NOT EXISTS expense_payments (
  payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID NOT NULL,
  expense_type TEXT NOT NULL CHECK (expense_type IN ('vendor', 'general')),
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'credit_card', 'debit_card', 'bank_transfer', 'check', 'upi', 'other')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_expense_payments_expense_id ON expense_payments(expense_id);
CREATE INDEX IF NOT EXISTS idx_expense_payments_expense_type ON expense_payments(expense_type);
CREATE INDEX IF NOT EXISTS idx_expense_payments_payment_date ON expense_payments(payment_date);

-- Enable RLS
ALTER TABLE expense_payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for expense_payments
CREATE POLICY "Users can view payments for their events"
  ON expense_payments FOR SELECT
  USING (
    expense_type = 'vendor' AND expense_id IN (
      SELECT ve.expense_id 
      FROM vendor_expenses ve
      JOIN user_events ue ON ve.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
    OR
    expense_type = 'general' AND expense_id IN (
      SELECT ge.expense_id 
      FROM general_expenses ge
      JOIN user_events ue ON ge.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert payments for their events"
  ON expense_payments FOR INSERT
  WITH CHECK (
    expense_type = 'vendor' AND expense_id IN (
      SELECT ve.expense_id 
      FROM vendor_expenses ve
      JOIN user_events ue ON ve.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
    OR
    expense_type = 'general' AND expense_id IN (
      SELECT ge.expense_id 
      FROM general_expenses ge
      JOIN user_events ue ON ge.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update payments for their events"
  ON expense_payments FOR UPDATE
  USING (
    expense_type = 'vendor' AND expense_id IN (
      SELECT ve.expense_id 
      FROM vendor_expenses ve
      JOIN user_events ue ON ve.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
    OR
    expense_type = 'general' AND expense_id IN (
      SELECT ge.expense_id 
      FROM general_expenses ge
      JOIN user_events ue ON ge.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete payments for their events"
  ON expense_payments FOR DELETE
  USING (
    expense_type = 'vendor' AND expense_id IN (
      SELECT ve.expense_id 
      FROM vendor_expenses ve
      JOIN user_events ue ON ve.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
    OR
    expense_type = 'general' AND expense_id IN (
      SELECT ge.expense_id 
      FROM general_expenses ge
      JOIN user_events ue ON ge.event_id = ue.event_id
      WHERE ue.user_id = auth.uid()
    )
  );

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_expense_payments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER expense_payments_updated_at
  BEFORE UPDATE ON expense_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_expense_payments_updated_at();

-- Create function to automatically update expense status based on payments
CREATE OR REPLACE FUNCTION update_expense_status()
RETURNS TRIGGER AS $$
DECLARE
  total_amount DECIMAL(10, 2);
  paid_amount DECIMAL(10, 2);
  expense_record RECORD;
BEGIN
  -- Get the expense record and calculate totals
  IF NEW.expense_type = 'vendor' THEN
    SELECT total_amount INTO total_amount
    FROM vendor_expenses
    WHERE expense_id = NEW.expense_id;
    
    SELECT COALESCE(SUM(amount), 0) INTO paid_amount
    FROM expense_payments
    WHERE expense_id = NEW.expense_id AND expense_type = 'vendor';
    
    -- Update vendor expense status
    UPDATE vendor_expenses
    SET status = CASE
      WHEN paid_amount >= total_amount THEN 'completed'::vendor_expense_status
      WHEN paid_amount > 0 THEN 'in_progress'::vendor_expense_status
      ELSE 'not_started'::vendor_expense_status
    END
    WHERE expense_id = NEW.expense_id;
    
  ELSIF NEW.expense_type = 'general' THEN
    SELECT amount INTO total_amount
    FROM general_expenses
    WHERE expense_id = NEW.expense_id;
    
    SELECT COALESCE(SUM(amount), 0) INTO paid_amount
    FROM expense_payments
    WHERE expense_id = NEW.expense_id AND expense_type = 'general';
    
    -- Update general expense status
    UPDATE general_expenses
    SET status = CASE
      WHEN paid_amount >= total_amount THEN 'completed'::vendor_expense_status
      WHEN paid_amount > 0 THEN 'in_progress'::vendor_expense_status
      ELSE 'not_started'::vendor_expense_status
    END
    WHERE expense_id = NEW.expense_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update status after payment insert/update
CREATE TRIGGER update_expense_status_after_payment_insert
  AFTER INSERT ON expense_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_expense_status();

CREATE TRIGGER update_expense_status_after_payment_update
  AFTER UPDATE ON expense_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_expense_status();

-- Create function to update status after payment deletion
CREATE OR REPLACE FUNCTION update_expense_status_after_delete()
RETURNS TRIGGER AS $$
DECLARE
  total_amount DECIMAL(10, 2);
  paid_amount DECIMAL(10, 2);
BEGIN
  -- Get the expense record and calculate totals
  IF OLD.expense_type = 'vendor' THEN
    SELECT total_amount INTO total_amount
    FROM vendor_expenses
    WHERE expense_id = OLD.expense_id;
    
    SELECT COALESCE(SUM(amount), 0) INTO paid_amount
    FROM expense_payments
    WHERE expense_id = OLD.expense_id AND expense_type = 'vendor';
    
    -- Update vendor expense status
    UPDATE vendor_expenses
    SET status = CASE
      WHEN paid_amount >= total_amount THEN 'completed'::vendor_expense_status
      WHEN paid_amount > 0 THEN 'in_progress'::vendor_expense_status
      ELSE 'not_started'::vendor_expense_status
    END
    WHERE expense_id = OLD.expense_id;
    
  ELSIF OLD.expense_type = 'general' THEN
    SELECT amount INTO total_amount
    FROM general_expenses
    WHERE expense_id = OLD.expense_id;
    
    SELECT COALESCE(SUM(amount), 0) INTO paid_amount
    FROM expense_payments
    WHERE expense_id = OLD.expense_id AND expense_type = 'general';
    
    -- Update general expense status
    UPDATE general_expenses
    SET status = CASE
      WHEN paid_amount >= total_amount THEN 'completed'::vendor_expense_status
      WHEN paid_amount > 0 THEN 'in_progress'::vendor_expense_status
      ELSE 'not_started'::vendor_expense_status
    END
    WHERE expense_id = OLD.expense_id;
  END IF;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update status after payment deletion
CREATE TRIGGER update_expense_status_after_payment_delete
  AFTER DELETE ON expense_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_expense_status_after_delete();
