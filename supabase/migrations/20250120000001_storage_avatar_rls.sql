-- Migration: Add RLS policies for avatar uploads in storage.objects
-- This allows users to upload and update their own avatars
-- File path format: avatars/{user_id}.{ext}

-- Enable RLS if not enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "avatar_upload_own_file" ON storage.objects;
DROP POLICY IF EXISTS "avatar_update_own_file" ON storage.objects;
DROP POLICY IF EXISTS "avatar_delete_own_file" ON storage.objects;
DROP POLICY IF EXISTS "avatar_read_public" ON storage.objects;

-- Policy: Users can upload their own avatar
CREATE POLICY "Users can upload their own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = owner
);

-- Policy: Users can update their own avatar
CREATE POLICY "Users can update their own avatar"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = owner
);

-- Policy: Users can delete their own avatar
CREATE POLICY "Users can delete their own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = owner
);

-- Policy: Public read access for avatars
CREATE POLICY "Public avatar read access"
ON storage.objects
FOR SELECT
USING (bucket_id = 'avatars');
