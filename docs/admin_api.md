# 7ftrends Admin API (Web)

Base: Supabase PostgREST + Edge Functions
Auth: Supabase Auth JWT (admin/moderator accounts)

- Auth & Roles
  - GET /functions/v1/admin-whoami
    - Res: { user_id, roles: [{role, region_code}] }

- Regions
  - GET /rest/v1/regions
  - POST /rest/v1/user_regions

- Competitions
  - POST /rest/v1/competitions
  - PATCH /rest/v1/competitions?id=eq.<id>
  - POST /functions/v1/competitions-status { id, status, reason? }
  - POST /functions/v1/competitions-duplicate { id }
  - POST /functions/v1/competitions-close { id }

- Moderation
  - GET /rest/v1/reports?status=eq.pending&region_code=eq.<code>
  - POST /functions/v1/moderation-act { target_type, target_id, action, reason }

- Users (admin)
  - POST /functions/v1/admin-search-users { query, filters }
  - POST /functions/v1/admin-ban { user_id, until?, reason }
  - POST /functions/v1/admin-unban { user_id }
  - POST /functions/v1/admin-verify { user_id }
  - POST /functions/v1/admin-points { user_id, delta, reason }
  - POST /functions/v1/admin-delete { user_id }

- Storage (Cloudflare R2)
  - POST /functions/v1/storage-presign { folder, filename, contentType, size }
  - POST /functions/v1/storage-publish { key }
  - POST /functions/v1/storage-delete { key }

- Broadcast & Notifications
  - POST /functions/v1/broadcast-send { title, body, regions[], roles[], link? }
  - POST /functions/v1/broadcast-preview {...}

- Analytics
  - GET /functions/v1/analytics-overview?range=7d
  - GET /functions/v1/analytics-competitions?id=<id>

Security
- Edge Functions check roles via DB using JWT. Service role used for privileged writes.
- PostgREST endpoints protected by RLS; moderators scoped by region.
