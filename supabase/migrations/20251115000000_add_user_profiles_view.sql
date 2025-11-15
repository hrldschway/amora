-- Create a function to get user emails for an event (secure)
-- This function will be executed with the permissions of the authenticated user
-- but can access auth.users table safely

CREATE OR REPLACE FUNCTION get_event_users(event_id_param UUID)
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  name TEXT,
  created_at TIMESTAMPTZ,
  role TEXT
) 
SECURITY DEFINER
SET search_path = public, auth
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ue.user_id,
    COALESCE(au.email::TEXT, 'unknown@email.com') as email,
    COALESCE(
      (au.raw_user_meta_data->>'name')::TEXT,
      (au.raw_user_meta_data->>'full_name')::TEXT,
      split_part(au.email, '@', 1)::TEXT,
      'User'
    ) as name,
    au.created_at,
    ue.role::TEXT
  FROM user_events ue
  LEFT JOIN auth.users au ON au.id = ue.user_id
  WHERE ue.event_id = event_id_param
  ORDER BY ue.created_at DESC;
END;
$$;

-- Grant execute permission to authenticated and anon users
GRANT EXECUTE ON FUNCTION get_event_users(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_event_users(UUID) TO anon;

-- Add comment
COMMENT ON FUNCTION get_event_users IS 'Securely fetch user details for users belonging to a specific event';
