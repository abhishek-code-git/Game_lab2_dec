ALTER TABLE public.school_settings
  ADD COLUMN IF NOT EXISTS break_reminder_minutes integer NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS max_session_minutes integer NOT NULL DEFAULT 15;

ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS avatar_emoji text NOT NULL DEFAULT '🌟';

ALTER TABLE public.sessions
  ADD COLUMN IF NOT EXISTS help_requests integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.stickers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  session_id uuid REFERENCES public.sessions(id) ON DELETE SET NULL,
  sticker_key text NOT NULL,
  earned_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.stickers TO authenticated;
GRANT ALL ON public.stickers TO service_role;
ALTER TABLE public.stickers ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS stickers_student_id_idx ON public.stickers (student_id, earned_at DESC);
CREATE INDEX IF NOT EXISTS stickers_session_id_idx ON public.stickers (session_id);

CREATE POLICY "Staff can view stickers for accessible classes"
  ON public.stickers FOR SELECT TO authenticated
  USING (
    (select public.has_role((select auth.uid()), 'owner'))
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = stickers.student_id AND public.can_access_class(s.class_id)
    )
  );

CREATE POLICY "Staff can award stickers for accessible classes"
  ON public.stickers FOR INSERT TO authenticated
  WITH CHECK (
    (select public.has_role((select auth.uid()), 'owner'))
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = stickers.student_id AND public.can_access_class(s.class_id)
    )
  );

CREATE POLICY "Owners can delete stickers"
  ON public.stickers FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'owner')));

CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  audience text NOT NULL DEFAULT 'all_teachers',
  pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS announcements_created_at_idx ON public.announcements (pinned DESC, created_at DESC);

CREATE POLICY "Staff can read announcements"
  ON public.announcements FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Owners can insert announcements"
  ON public.announcements FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'owner')));

CREATE POLICY "Owners can update announcements"
  ON public.announcements FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'owner')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'owner')));

CREATE POLICY "Owners can delete announcements"
  ON public.announcements FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'owner')));

CREATE TABLE IF NOT EXISTS public.announcement_reads (
  announcement_id uuid NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (announcement_id, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.announcement_reads TO authenticated;
GRANT ALL ON public.announcement_reads TO service_role;
ALTER TABLE public.announcement_reads ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS announcement_reads_user_id_idx ON public.announcement_reads (user_id);

CREATE POLICY "Staff can read own or all announcement reads"
  ON public.announcement_reads FOR SELECT TO authenticated
  USING (
    user_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'owner'))
  );

CREATE POLICY "Staff can mark announcements read"
  ON public.announcement_reads FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Staff can clear own announcement read"
  ON public.announcement_reads FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()));

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL DEFAULT 'info',
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  link text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON public.notifications (user_id, created_at DESC);

CREATE POLICY "Users can read own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Staff can create notifications"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'owner'))
  );

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own notifications"
  ON public.notifications FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()));

CREATE TABLE IF NOT EXISTS public.training_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL,
  topic text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  due_date date,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_items TO authenticated;
GRANT ALL ON public.training_items TO service_role;
ALTER TABLE public.training_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS training_items_teacher_id_idx ON public.training_items (teacher_id, due_date);

CREATE POLICY "Owners and assigned teachers can view training items"
  ON public.training_items FOR SELECT TO authenticated
  USING (
    teacher_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'owner'))
  );

CREATE POLICY "Owners can create training items"
  ON public.training_items FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'owner')));

CREATE POLICY "Owners and assigned teachers can update training items"
  ON public.training_items FOR UPDATE TO authenticated
  USING (
    teacher_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'owner'))
  )
  WITH CHECK (
    teacher_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'owner'))
  );

CREATE POLICY "Owners can delete training items"
  ON public.training_items FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'owner')));

CREATE TABLE IF NOT EXISTS public.student_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  name text NOT NULL,
  student_ids uuid[] NOT NULL DEFAULT '{}',
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_groups TO authenticated;
GRANT ALL ON public.student_groups TO service_role;
ALTER TABLE public.student_groups ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS student_groups_class_id_idx ON public.student_groups (class_id);

CREATE POLICY "Staff can view student groups for accessible classes"
  ON public.student_groups FOR SELECT TO authenticated
  USING (public.can_access_class(class_id));

CREATE POLICY "Staff can create student groups for accessible classes"
  ON public.student_groups FOR INSERT TO authenticated
  WITH CHECK (public.can_access_class(class_id));

CREATE POLICY "Staff can update student groups for accessible classes"
  ON public.student_groups FOR UPDATE TO authenticated
  USING (public.can_access_class(class_id))
  WITH CHECK (public.can_access_class(class_id));

CREATE POLICY "Staff can delete student groups for accessible classes"
  ON public.student_groups FOR DELETE TO authenticated
  USING (public.can_access_class(class_id));