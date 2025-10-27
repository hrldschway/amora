-- Disable Row Level Security policies for development
-- This allows full access to all tables without authentication

-- Disable RLS on all tables
ALTER TABLE weddings DISABLE ROW LEVEL SECURITY;
ALTER TABLE families DISABLE ROW LEVEL SECURITY;
ALTER TABLE guests DISABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps DISABLE ROW LEVEL SECURITY;
ALTER TABLE guest_responses DISABLE ROW LEVEL SECURITY;
ALTER TABLE rsvp_history DISABLE ROW LEVEL SECURITY;

-- Drop all existing RLS policies to clean up
DROP POLICY IF EXISTS "Allow family to view their guests" ON guests;
DROP POLICY IF EXISTS "Allow family to manage their RSVPs" ON rsvps;
DROP POLICY IF EXISTS "Allow family to manage their guest responses" ON guest_responses;
DROP POLICY IF EXISTS "Allow authenticated users full access to weddings" ON weddings;
DROP POLICY IF EXISTS "Allow wedding hosts to manage their families" ON families;