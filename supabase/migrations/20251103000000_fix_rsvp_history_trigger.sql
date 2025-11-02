-- Fix the log_rsvp_changes trigger to use event_id directly from rsvps table
-- This prevents null event_id errors when families are deleted and the trigger fires

DROP TRIGGER IF EXISTS trigger_log_rsvp_changes ON rsvps;
DROP FUNCTION IF EXISTS log_rsvp_changes();

CREATE OR REPLACE FUNCTION log_rsvp_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Use event_id directly from the NEW rsvp record
        INSERT INTO rsvp_history (event_id, rsvp_id, change_type, new_values)
        VALUES (NEW.event_id, NEW.rsvp_id, 'INSERT', to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Use event_id directly from the NEW rsvp record
        INSERT INTO rsvp_history (event_id, rsvp_id, change_type, old_values, new_values)
        VALUES (NEW.event_id, NEW.rsvp_id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        -- Use event_id directly from the OLD rsvp record
        INSERT INTO rsvp_history (event_id, rsvp_id, change_type, old_values)
        VALUES (OLD.event_id, OLD.rsvp_id, 'DELETE', to_jsonb(OLD));
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_rsvp_changes
    AFTER INSERT OR UPDATE OR DELETE ON rsvps
    FOR EACH ROW
    EXECUTE FUNCTION log_rsvp_changes();
