DROP POLICY IF EXISTS "game_assets_read" ON storage.objects;

CREATE POLICY "game_assets_read"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'game-assets'
  AND (
    (SELECT public.has_role((SELECT auth.uid()), 'owner'::public.app_role))
    OR (SELECT public.has_role((SELECT auth.uid()), 'teacher'::public.app_role))
  )
);