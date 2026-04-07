# Supabase Storage Configuration

## Create bucket `travel-files`

1. Go to Supabase Dashboard → Storage
2. Create new bucket named `travel-files`
3. Set as **Private** (not public)

## Storage RLS Policies

Run in SQL Editor:

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Authenticated can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'travel-files'
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to read files
CREATE POLICY "Authenticated can read"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'travel-files'
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete files
CREATE POLICY "Authenticated can delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'travel-files'
  AND auth.role() = 'authenticated'
);
```
