-- Allow the same saved CV formats that the candidate CV library supports.
-- Run after the existing application/security migrations. Access policies stay unchanged.
update
  storage.buckets
set
  allowed_mime_types = array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  file_size_limit = 4194304
where
  id = 'hrwala-application-cvs';
