-- Private Storage bucket for the photographer's full-size originals.
--
-- Path: <listing id>/<original file name>
--
-- Private, with no Storage policies: website logins and visitors can't list,
-- read, upload or delete here. Server routes use the service role key to
-- hand out short-lived signed URLs:
--   * upload: the admin's browser uploads straight to Storage (bypasses
--     Vercel's ~4.5 MB request limit)
--   * download: links that expire after 10 minutes
--
-- 50 MB per file. Any file type is allowed, because photographers may send
-- RAW files (.cr3, .arw, .dng) that browsers don't label as images.
--
-- Safe to run more than once.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-originals', 'listing-originals', false, 52428800, null)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Check: should return one row with public = false and 52428800.
select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'listing-originals';
