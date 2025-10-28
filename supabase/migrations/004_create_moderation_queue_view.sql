-- Create moderation_queue view for the moderation page
-- This view combines reports with additional context

CREATE OR REPLACE VIEW moderation_queue AS
SELECT 
  r.id,
  r.target_type,
  r.target_id,
  r.reason,
  r.reporter_id,
  r.region_code,
  r.status,
  r.created_at,
  au.email as reporter_email,
  p.username as reporter_username
FROM reports r
LEFT JOIN auth.users au ON au.id = r.reporter_id
LEFT JOIN profiles p ON p.user_id = r.reporter_id
WHERE r.status = 'pending'
ORDER BY r.created_at DESC;

-- Grant access to authenticated users (will be filtered by RLS)
GRANT SELECT ON moderation_queue TO authenticated;
