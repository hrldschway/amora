-- Remove foreign key constraint from rsvp_history to allow historical records
-- even after the referenced RSVP is deleted
-- History tables should preserve records for audit purposes

ALTER TABLE rsvp_history 
DROP CONSTRAINT IF EXISTS rsvp_history_rsvp_id_fkey;

-- Also remove the event_id foreign key constraint for consistency
ALTER TABLE rsvp_history 
DROP CONSTRAINT IF EXISTS rsvp_history_event_id_fkey;

-- Keep the indexes for query performance
-- (they were already created and don't need foreign keys)
