-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types/enums
CREATE TYPE age_group_type AS ENUM ('adult', 'child', 'infant');
CREATE TYPE attending_status_type AS ENUM ('yes', 'no', 'maybe');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Wedding Events Table
CREATE TABLE weddings (
    wedding_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    couple_name VARCHAR(200) NOT NULL,
    wedding_date DATE NOT NULL,
    venue_name VARCHAR(200),
    venue_address TEXT,
    max_capacity INTEGER DEFAULT 100,
    rsvp_deadline DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for weddings updated_at
CREATE TRIGGER update_weddings_updated_at 
    BEFORE UPDATE ON weddings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Families Table
CREATE TABLE families (
    family_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wedding_id UUID NOT NULL REFERENCES weddings(wedding_id) ON DELETE CASCADE,
    family_name VARCHAR(200) NOT NULL,
    primary_contact_email VARCHAR(200),
    invitation_token VARCHAR(500) UNIQUE,
    seats_allocated INTEGER DEFAULT 2 CHECK (seats_allocated > 0),
    invitation_sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trigger for families updated_at
CREATE TRIGGER update_families_updated_at 
    BEFORE UPDATE ON families 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create unique index on invitation_token
CREATE UNIQUE INDEX idx_families_invitation_token ON families(invitation_token) WHERE invitation_token IS NOT NULL;

-- Guests Table
CREATE TABLE guests (
    guest_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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

-- Create trigger for guests updated_at
CREATE TRIGGER update_guests_updated_at 
    BEFORE UPDATE ON guests 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Ensure only one family head per family
CREATE UNIQUE INDEX idx_one_family_head_per_family 
    ON guests(family_id) 
    WHERE is_family_head = TRUE;

-- RSVPs Table
CREATE TABLE rsvps (
    rsvp_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL REFERENCES families(family_id) ON DELETE CASCADE,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    total_attending INTEGER DEFAULT 0 CHECK (total_attending >= 0),
    dietary_notes TEXT,
    accessibility_needs TEXT,
    additional_comments TEXT,
    last_modified TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure one RSVP per family (latest wins)
CREATE UNIQUE INDEX idx_one_rsvp_per_family ON rsvps(family_id);

-- Individual RSVP Responses
CREATE TABLE guest_responses (
    response_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rsvp_id UUID NOT NULL REFERENCES rsvps(rsvp_id) ON DELETE CASCADE,
    guest_id UUID NOT NULL REFERENCES guests(guest_id) ON DELETE CASCADE,
    attending_status attending_status_type NOT NULL,
    meal_preference VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure one response per guest per RSVP
CREATE UNIQUE INDEX idx_one_response_per_guest_rsvp ON guest_responses(rsvp_id, guest_id);

-- RSVP History/Audit Trail
CREATE TABLE rsvp_history (
    history_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rsvp_id UUID NOT NULL REFERENCES rsvps(rsvp_id) ON DELETE CASCADE,
    changed_by VARCHAR(200),
    change_type VARCHAR(50),
    old_values JSONB,
    new_values JSONB,
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_families_wedding_id ON families(wedding_id);
CREATE INDEX idx_guests_family_id ON guests(family_id);
CREATE INDEX idx_guests_full_name ON guests(first_name, last_name);
CREATE INDEX idx_guests_email ON guests(email) WHERE email IS NOT NULL;
CREATE INDEX idx_rsvps_family_id ON rsvps(family_id);
CREATE INDEX idx_rsvps_submitted_at ON rsvps(submitted_at);
CREATE INDEX idx_guest_responses_rsvp_id ON guest_responses(rsvp_id);
CREATE INDEX idx_guest_responses_guest_id ON guest_responses(guest_id);
CREATE INDEX idx_rsvp_history_rsvp_id ON rsvp_history(rsvp_id);
CREATE INDEX idx_rsvp_history_changed_at ON rsvp_history(changed_at);

-- Create views for common queries
CREATE VIEW v_family_guest_count AS
SELECT 
    f.family_id,
    f.family_name,
    f.seats_allocated,
    COUNT(g.guest_id) as total_guests,
    COUNT(CASE WHEN g.age_group = 'adult' THEN 1 END) as adult_count,
    COUNT(CASE WHEN g.age_group = 'child' THEN 1 END) as child_count,
    COUNT(CASE WHEN g.age_group = 'infant' THEN 1 END) as infant_count
FROM families f
LEFT JOIN guests g ON f.family_id = g.family_id
GROUP BY f.family_id, f.family_name, f.seats_allocated;

CREATE VIEW v_rsvp_summary AS
SELECT 
    w.wedding_id,
    w.couple_name,
    COUNT(DISTINCT f.family_id) as total_families,
    COUNT(DISTINCT CASE WHEN r.rsvp_id IS NOT NULL THEN f.family_id END) as families_responded,
    SUM(f.seats_allocated) as total_seats_allocated,
    COALESCE(SUM(r.total_attending), 0) as total_attending,
    COUNT(DISTINCT g.guest_id) as total_guests_invited
FROM weddings w
LEFT JOIN families f ON w.wedding_id = f.wedding_id
LEFT JOIN rsvps r ON f.family_id = r.family_id
LEFT JOIN guests g ON f.family_id = g.family_id
GROUP BY w.wedding_id, w.couple_name;

-- Function to automatically generate invitation tokens
CREATE OR REPLACE FUNCTION generate_invitation_token()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.invitation_token IS NULL THEN
        NEW.invitation_token := uuid_generate_v4()::TEXT;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically generate invitation tokens
CREATE TRIGGER trigger_generate_invitation_token
    BEFORE INSERT ON families
    FOR EACH ROW
    WHEN (NEW.invitation_token IS NULL)
    EXECUTE FUNCTION generate_invitation_token();

-- Function to validate RSVP attendance doesn't exceed allocated seats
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

-- Trigger to validate RSVP attendance
CREATE TRIGGER trigger_validate_rsvp_attendance
    BEFORE INSERT OR UPDATE ON rsvps
    FOR EACH ROW
    EXECUTE FUNCTION validate_rsvp_attendance();

-- Function to log RSVP changes
CREATE OR REPLACE FUNCTION log_rsvp_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO rsvp_history (rsvp_id, change_type, new_values)
        VALUES (NEW.rsvp_id, 'INSERT', to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO rsvp_history (rsvp_id, change_type, old_values, new_values)
        VALUES (NEW.rsvp_id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO rsvp_history (rsvp_id, change_type, old_values)
        VALUES (OLD.rsvp_id, 'DELETE', to_jsonb(OLD));
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Trigger to log RSVP changes
CREATE TRIGGER trigger_log_rsvp_changes
    AFTER INSERT OR UPDATE OR DELETE ON rsvps
    FOR EACH ROW
    EXECUTE FUNCTION log_rsvp_changes();

-- Row Level Security (RLS) Policies
ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE guest_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvp_history ENABLE ROW LEVEL SECURITY;

-- Policies for public access to wedding information (read-only)
CREATE POLICY "Allow public read access to weddings" ON weddings
    FOR SELECT USING (true);

-- Policies for family access via invitation token
CREATE POLICY "Allow family access via invitation token" ON families
    FOR ALL USING (
        invitation_token = current_setting('app.invitation_token', true)
    );

-- Policies for guests - families can manage their own guests
CREATE POLICY "Allow family to manage their guests" ON guests
    FOR ALL USING (
        family_id IN (
            SELECT family_id FROM families 
            WHERE invitation_token = current_setting('app.invitation_token', true)
        )
    );

-- Policies for RSVPs - families can manage their own RSVPs
CREATE POLICY "Allow family to manage their RSVPs" ON rsvps
    FOR ALL USING (
        family_id IN (
            SELECT family_id FROM families 
            WHERE invitation_token = current_setting('app.invitation_token', true)
        )
    );

-- Policies for guest responses
CREATE POLICY "Allow family to manage their guest responses" ON guest_responses
    FOR ALL USING (
        rsvp_id IN (
            SELECT r.rsvp_id FROM rsvps r
            JOIN families f ON r.family_id = f.family_id
            WHERE f.invitation_token = current_setting('app.invitation_token', true)
        )
    );

-- Admin policies (for authenticated wedding hosts)
CREATE POLICY "Allow authenticated users full access to weddings" ON weddings
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow wedding hosts to manage their families" ON families
    FOR ALL USING (
        wedding_id IN (
            SELECT wedding_id FROM weddings 
            WHERE auth.uid() IS NOT NULL
        )
    );

-- Insert sample data for development
INSERT INTO weddings (couple_name, wedding_date, venue_name, venue_address, max_capacity, rsvp_deadline)
VALUES (
    'John & Jane Smith',
    '2025-12-15',
    'Grand Ballroom Hotel',
    '123 Wedding Avenue, City, State 12345',
    150,
    '2025-11-15'
);

-- Get the wedding ID for sample families
DO $$
DECLARE
    sample_wedding_id UUID;
BEGIN
    SELECT wedding_id INTO sample_wedding_id FROM weddings WHERE couple_name = 'John & Jane Smith';
    
    -- Insert sample families
    INSERT INTO families (wedding_id, family_name, primary_contact_email, seats_allocated) VALUES
    (sample_wedding_id, 'The Johnson Family', 'johnson@example.com', 4),
    (sample_wedding_id, 'The Brown Family', 'brown@example.com', 3),
    (sample_wedding_id, 'The Davis Family', 'davis@example.com', 2);
END $$;