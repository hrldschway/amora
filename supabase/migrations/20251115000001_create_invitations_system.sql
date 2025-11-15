-- Create pending invitations table
CREATE TABLE IF NOT EXISTS pending_invitations (
  invitation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  invited_by UUID REFERENCES auth.users(id),
  invitation_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, accepted, expired
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  accepted_at TIMESTAMPTZ,
  CONSTRAINT valid_role CHECK (role IN ('owner', 'admin', 'member'))
);

-- Create index for faster lookups
CREATE INDEX idx_pending_invitations_email ON pending_invitations(email);
CREATE INDEX idx_pending_invitations_token ON pending_invitations(invitation_token);
CREATE INDEX idx_pending_invitations_status ON pending_invitations(status);

-- Add RLS policies
ALTER TABLE pending_invitations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view invitations for their email
CREATE POLICY "Users can view their own invitations"
  ON pending_invitations
  FOR SELECT
  TO authenticated
  USING (email = auth.jwt()->>'email');

-- Policy: Event owners/admins can create invitations
CREATE POLICY "Event members can create invitations"
  ON pending_invitations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_events
      WHERE user_events.event_id = pending_invitations.event_id
      AND user_events.user_id = auth.uid()
    )
  );

-- Policy: Event owners/admins can view all invitations for their events
CREATE POLICY "Event members can view event invitations"
  ON pending_invitations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_events
      WHERE user_events.event_id = pending_invitations.event_id
      AND user_events.user_id = auth.uid()
    )
  );

-- Function to automatically add user to event when they sign up with an invited email
CREATE OR REPLACE FUNCTION handle_new_user_with_invitation()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, auth
LANGUAGE plpgsql
AS $$
DECLARE
  invitation RECORD;
BEGIN
  -- Check if there's a pending invitation for this email
  SELECT * INTO invitation
  FROM pending_invitations
  WHERE email = NEW.email
  AND status = 'pending'
  AND expires_at > now()
  ORDER BY created_at DESC
  LIMIT 1;

  -- If invitation exists, add user to the event
  IF FOUND THEN
    -- Insert into user_events
    INSERT INTO user_events (user_id, event_id, role, is_primary)
    VALUES (NEW.id, invitation.event_id, invitation.role, false)
    ON CONFLICT (user_id, event_id) DO NOTHING;

    -- Update invitation status
    UPDATE pending_invitations
    SET status = 'accepted',
        accepted_at = now()
    WHERE invitation_id = invitation.invitation_id;

    -- Log the action
    RAISE NOTICE 'User % added to event % with role %', NEW.id, invitation.event_id, invitation.role;
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger on auth.users
-- Note: This trigger fires AFTER a user is inserted into auth.users
DROP TRIGGER IF EXISTS on_auth_user_created_add_to_event ON auth.users;
CREATE TRIGGER on_auth_user_created_add_to_event
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user_with_invitation();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON pending_invitations TO authenticated;

-- Add comment
COMMENT ON TABLE pending_invitations IS 'Stores pending invitations for users to join events';
COMMENT ON FUNCTION handle_new_user_with_invitation IS 'Automatically adds newly registered users to events if they have a pending invitation';
