-- Add company column to vendor_expenses table
ALTER TABLE vendor_expenses 
ADD COLUMN IF NOT EXISTS company TEXT;
