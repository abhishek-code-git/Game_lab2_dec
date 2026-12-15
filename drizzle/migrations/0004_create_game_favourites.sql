CREATE TABLE IF NOT EXISTS public.game_favourites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  game_id uuid NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, game_id)
);

CREATE INDEX IF NOT EXISTS game_favourites_user_id_idx ON public.game_favourites (user_id);

GRANT SELECT, INSERT, DELETE ON public.game_favourites TO authenticated;
GRANT ALL ON public.game_favourites TO service_role;

ALTER TABLE public.game_favourites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own game favourites"
ON public.game_favourites
FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can add own game favourites"
ON public.game_favourites
FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can remove own game favourites"
ON public.game_favourites
FOR DELETE
TO authenticated
USING ((select auth.uid()) = user_id);