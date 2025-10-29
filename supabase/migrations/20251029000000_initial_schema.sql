-- Complete Event Management System Migration
-- Created: October 29, 2025
-- This migration creates all tables from scratch with event_id as the first column after primary keys

-- Step 1: Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 2: Create custom types/enums
CREATE TYPE event_type AS ENUM (
    'wedding',
    'birthday',
    'anniversary',
    'corporate_event',
    'baby_shower',
    'engagement',
    'graduation',
    'retirement',
    'other'
);

CREATE TYPE age_group_type AS ENUM ('adult', 'child', 'infant');
CREATE TYPE attending_status_type AS ENUM ('yes', 'no', 'maybe');
CREATE TYPE vendor_expense_status AS ENUM ('not_started', 'in_progress', 'completed', 'cancelled');

-- Step 3: Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Step 4: Create events table (primary table - no event_id needed)
CREATE TABLE events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_name VARCHAR(200) NOT NULL,
    event_type event_type NOT NULL,
    event_date DATE,
    venue_name VARCHAR(200),
    venue_address TEXT,
    max_capacity INTEGER DEFAULT 100,
    rsvp_deadline DATE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_events_updated_at 
    BEFORE UPDATE ON events 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Step 5: Create user_events junction table (associates users with events)
CREATE TABLE user_events (
    user_event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'owner',
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, event_id)
);

CREATE TRIGGER update_user_events_updated_at 
    BEFORE UPDATE ON user_events 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_user_events_user_id ON user_events(user_id);
CREATE INDEX idx_user_events_event_id ON user_events(event_id);
CREATE INDEX idx_user_events_primary ON user_events(user_id, is_primary) WHERE is_primary = TRUE;

-- Step 6: Create families table (event_id as first column after primary key)
CREATE TABLE families (
    family_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    family_name VARCHAR(200) NOT NULL,
    primary_contact_email VARCHAR(200),
    invitation_token VARCHAR(500) UNIQUE,
    seats_allocated INTEGER DEFAULT 2 CHECK (seats_allocated > 0),
    invitation_sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_families_updated_at 
    BEFORE UPDATE ON families 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE UNIQUE INDEX idx_families_invitation_token ON families(invitation_token) WHERE invitation_token IS NOT NULL;
CREATE INDEX idx_families_event_id ON families(event_id);

-- Step 7: Create guests table (event_id as first column after primary key)
CREATE TABLE guests (
    guest_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    family_id UUID NOT NULL REFERENCES families(family_id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(200),
    phone VARCHAR(20),
    age_group age_group_type DEFAULT 'adult',
    is_family_head BOOLEAN DEFAULT FALSE,
    dietary_restrictions TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_guests_updated_at 
    BEFORE UPDATE ON guests 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_guests_event_id ON guests(event_id);
CREATE INDEX idx_guests_family_id ON guests(family_id);
CREATE INDEX idx_guests_full_name ON guests(first_name, last_name);
CREATE INDEX idx_guests_email ON guests(email) WHERE email IS NOT NULL;
CREATE UNIQUE INDEX idx_one_family_head_per_family ON guests(family_id) WHERE is_family_head = TRUE;

-- Step 8: Create rsvps table (event_id as first column after primary key)
CREATE TABLE rsvps (
    rsvp_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    family_id UUID NOT NULL REFERENCES families(family_id) ON DELETE CASCADE,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    total_attending INTEGER DEFAULT 0 CHECK (total_attending >= 0),
    dietary_notes TEXT,
    accessibility_needs TEXT,
    additional_comments TEXT,
    last_modified TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_rsvps_event_id ON rsvps(event_id);
CREATE INDEX idx_rsvps_family_id ON rsvps(family_id);
CREATE UNIQUE INDEX idx_one_rsvp_per_family ON rsvps(family_id);
CREATE INDEX idx_rsvps_submitted_at ON rsvps(submitted_at);

-- Step 9: Create guest_responses table (event_id as first column after primary key)
CREATE TABLE guest_responses (
    response_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    rsvp_id UUID NOT NULL REFERENCES rsvps(rsvp_id) ON DELETE CASCADE,
    guest_id UUID NOT NULL REFERENCES guests(guest_id) ON DELETE CASCADE,
    attending_status attending_status_type NOT NULL,
    meal_preference VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_guest_responses_event_id ON guest_responses(event_id);
CREATE INDEX idx_guest_responses_rsvp_id ON guest_responses(rsvp_id);
CREATE INDEX idx_guest_responses_guest_id ON guest_responses(guest_id);
CREATE UNIQUE INDEX idx_one_response_per_guest_rsvp ON guest_responses(rsvp_id, guest_id);

-- Step 10: Create rsvp_history table (event_id as first column after primary key)
CREATE TABLE rsvp_history (
    history_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    rsvp_id UUID NOT NULL REFERENCES rsvps(rsvp_id) ON DELETE CASCADE,
    changed_by VARCHAR(200),
    change_type VARCHAR(50),
    old_values JSONB,
    new_values JSONB,
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_rsvp_history_event_id ON rsvp_history(event_id);
CREATE INDEX idx_rsvp_history_rsvp_id ON rsvp_history(rsvp_id);
CREATE INDEX idx_rsvp_history_changed_at ON rsvp_history(changed_at);

-- Step 11: Create vendor_expenses table (event_id as first column after primary key)
CREATE TABLE vendor_expenses (
    expense_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    contact_number TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status vendor_expense_status NOT NULL DEFAULT 'not_started',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_vendor_expenses_updated_at 
    BEFORE UPDATE ON vendor_expenses 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_vendor_expenses_event_id ON vendor_expenses(event_id);
CREATE INDEX idx_vendor_expenses_status ON vendor_expenses(status);

-- Step 12: Create general_expenses table (event_id as first column after primary key)
CREATE TABLE general_expenses (
    expense_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_general_expenses_updated_at 
    BEFORE UPDATE ON general_expenses 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_general_expenses_event_id ON general_expenses(event_id);

-- Step 13: Create invitation token generation function
CREATE OR REPLACE FUNCTION generate_invitation_token()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.invitation_token IS NULL THEN
        NEW.invitation_token := uuid_generate_v4()::TEXT;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generate_invitation_token
    BEFORE INSERT ON families
    FOR EACH ROW
    WHEN (NEW.invitation_token IS NULL)
    EXECUTE FUNCTION generate_invitation_token();

-- Step 14: Create RSVP validation function
CREATE OR REPLACE FUNCTION validate_rsvp_attendance()
RETURNS TRIGGER AS $$
DECLARE
    allocated_seats INTEGER;
BEGIN
    SELECT seats_allocated INTO allocated_seats
    FROM families 
    WHERE family_id = NEW.family_id;
    
    IF NEW.total_attending > allocated_seats THEN
        RAISE EXCEPTION 'Total attending (%) exceeds allocated seats (%)', NEW.total_attending, allocated_seats;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_validate_rsvp_attendance
    BEFORE INSERT OR UPDATE ON rsvps
    FOR EACH ROW
    EXECUTE FUNCTION validate_rsvp_attendance();

-- Step 15: Create RSVP change logging function
CREATE OR REPLACE FUNCTION log_rsvp_changes()
RETURNS TRIGGER AS $$
DECLARE
    v_event_id UUID;
BEGIN
    IF TG_OP = 'INSERT' THEN
        SELECT event_id INTO v_event_id FROM families WHERE family_id = NEW.family_id;
        INSERT INTO rsvp_history (event_id, rsvp_id, change_type, new_values)
        VALUES (v_event_id, NEW.rsvp_id, 'INSERT', to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        SELECT event_id INTO v_event_id FROM families WHERE family_id = NEW.family_id;
        INSERT INTO rsvp_history (event_id, rsvp_id, change_type, old_values, new_values)
        VALUES (v_event_id, NEW.rsvp_id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT event_id INTO v_event_id FROM families WHERE family_id = OLD.family_id;
        INSERT INTO rsvp_history (event_id, rsvp_id, change_type, old_values)
        VALUES (v_event_id, OLD.rsvp_id, 'DELETE', to_jsonb(OLD));
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_rsvp_changes
    AFTER INSERT OR UPDATE OR DELETE ON rsvps
    FOR EACH ROW
    EXECUTE FUNCTION log_rsvp_changes();

-- Step 16: Create function to create event with user association
CREATE OR REPLACE FUNCTION create_event_with_user(
    p_user_id UUID,
    p_event_name VARCHAR(200),
    p_event_type event_type,
    p_event_date DATE DEFAULT NULL,
    p_venue_name VARCHAR(200) DEFAULT NULL,
    p_venue_address TEXT DEFAULT NULL,
    p_max_capacity INTEGER DEFAULT 100,
    p_description TEXT DEFAULT NULL,
    p_is_primary BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_event_id UUID;
BEGIN
    -- Create the event
    INSERT INTO events (
        event_name,
        event_type,
        event_date,
        venue_name,
        venue_address,
        max_capacity,
        description
    )
    VALUES (
        p_event_name,
        p_event_type,
        p_event_date,
        p_venue_name,
        p_venue_address,
        p_max_capacity,
        p_description
    )
    RETURNING event_id INTO v_event_id;

    -- If this should be primary, unset other primary events for this user
    IF p_is_primary THEN
        UPDATE user_events
        SET is_primary = FALSE
        WHERE user_id = p_user_id;
    END IF;

    -- Associate the event with the user
    INSERT INTO user_events (
        user_id,
        event_id,
        role,
        is_primary
    )
    VALUES (
        p_user_id,
        v_event_id,
        'owner',
        p_is_primary
    );

    RETURN v_event_id;
END;
$$;

-- Step 17: Create views
CREATE VIEW v_family_guest_count AS
SELECT 
    f.family_id,
    f.event_id,
    f.family_name,
    f.seats_allocated,
    COUNT(g.guest_id) as total_guests,
    COUNT(CASE WHEN g.age_group = 'adult' THEN 1 END) as adult_count,
    COUNT(CASE WHEN g.age_group = 'child' THEN 1 END) as child_count,
    COUNT(CASE WHEN g.age_group = 'infant' THEN 1 END) as infant_count
FROM families f
LEFT JOIN guests g ON f.family_id = g.family_id
GROUP BY f.family_id, f.event_id, f.family_name, f.seats_allocated;

CREATE VIEW v_rsvp_summary AS
SELECT 
    e.event_id,
    e.event_name,
    e.event_type,
    COUNT(DISTINCT f.family_id) as total_families,
    COUNT(DISTINCT CASE WHEN r.rsvp_id IS NOT NULL THEN f.family_id END) as families_responded,
    SUM(f.seats_allocated) as total_seats_allocated,
    COALESCE(SUM(r.total_attending), 0) as total_attending,
    COUNT(DISTINCT g.guest_id) as total_guests_invited
FROM events e
LEFT JOIN families f ON e.event_id = f.event_id
LEFT JOIN rsvps r ON f.family_id = r.family_id
LEFT JOIN guests g ON f.family_id = g.family_id
GROUP BY e.event_id, e.event_name, e.event_type;

-- Step 18: Disable Row Level Security (RLS) on all tables
ALTER TABLE events DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_events DISABLE ROW LEVEL SECURITY;
ALTER TABLE families DISABLE ROW LEVEL SECURITY;
ALTER TABLE guests DISABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps DISABLE ROW LEVEL SECURITY;
ALTER TABLE guest_responses DISABLE ROW LEVEL SECURITY;
ALTER TABLE rsvp_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_expenses DISABLE ROW LEVEL SECURITY;
ALTER TABLE general_expenses DISABLE ROW LEVEL SECURITY;
