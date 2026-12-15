-- Additive migration 0008: Smart-Board Classroom Mode, Curriculum Lesson Plans,
-- Class-Level / Non-Session Observations, and Child Portfolios (SCERT Preschool-I + Preschool-II)
-- Preserves all existing tables, sessions, students, responses, triggers, and RLS policies.

-- 1. Academic Year & Curriculum Level on classes
ALTER TABLE public.classes
  ADD COLUMN IF NOT EXISTS academic_year text NOT NULL DEFAULT '2026-27',
  ADD COLUMN IF NOT EXISTS curriculum_level text NOT NULL DEFAULT 'Preschool-I'
    CHECK (curriculum_level IN ('Preschool-I', 'Preschool-II'));

-- 2. Classroom interaction modes, learning outcome codes, and source transparency on games
ALTER TABLE public.games
  ADD COLUMN IF NOT EXISTS interaction_modes text[] NOT NULL DEFAULT ARRAY['both']::text[],
  ADD COLUMN IF NOT EXISTS learning_outcome_codes text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS is_source_prescribed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS curriculum_level text NOT NULL DEFAULT 'Both';

-- 3. Extend observations so teachers can record Class-level OR Individual observations
-- directly from Classroom Mode or Child Profiles (even outside an active game session).
ALTER TABLE public.observations
  ALTER COLUMN session_id DROP NOT NULL;

ALTER TABLE public.observations
  ADD COLUMN IF NOT EXISTS class_id uuid REFERENCES public.classes(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS theme_id text,
  ADD COLUMN IF NOT EXISTS outcome_code text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'practising'
    CHECK (status IN ('introduced', 'practising', 'demonstrated', 'needs_opportunities', 'not_observed')),
  ADD COLUMN IF NOT EXISTS observation_scope text NOT NULL DEFAULT 'child'
    CHECK (observation_scope IN ('class', 'child'));

DROP POLICY IF EXISTS obs_read ON public.observations;
DROP POLICY IF EXISTS obs_teacher ON public.observations;

CREATE POLICY obs_read ON public.observations
  FOR SELECT TO authenticated
  USING (
    public.has_role((SELECT auth.uid()), 'owner'::public.app_role)
    OR (session_id IS NOT NULL AND public.can_access_session(session_id))
    OR (class_id IS NOT NULL AND public.can_access_class(class_id))
  );

CREATE POLICY obs_teacher ON public.observations
  FOR ALL TO authenticated
  USING (
    public.has_role((SELECT auth.uid()), 'owner'::public.app_role)
    OR (
      teacher_id = (SELECT auth.uid())
      AND (
        (session_id IS NOT NULL AND public.can_access_session(session_id))
        OR (class_id IS NOT NULL AND public.can_access_class(class_id))
      )
    )
  )
  WITH CHECK (
    public.has_role((SELECT auth.uid()), 'owner'::public.app_role)
    OR (
      teacher_id = (SELECT auth.uid())
      AND (
        (session_id IS NOT NULL AND public.can_access_session(session_id))
        OR (class_id IS NOT NULL AND public.can_access_class(class_id))
      )
    )
  );

-- 4. Curriculum & Teacher Lesson Plans (source-prescribed + school custom plans clearly distinguished)
CREATE TABLE IF NOT EXISTS public.curriculum_lesson_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  curriculum_level text NOT NULL DEFAULT 'Preschool-I' CHECK (curriculum_level IN ('Preschool-I', 'Preschool-II')),
  week_range text NOT NULL,
  source_doc text NOT NULL DEFAULT 'Preschool-I.pdf',
  source_page text NOT NULL DEFAULT '',
  is_source_prescribed boolean NOT NULL DEFAULT false,
  developmental_goal text NOT NULL DEFAULT 'IL' CHECK (developmental_goal IN ('HW', 'EC', 'IL')),
  curricular_goal text NOT NULL,
  competency_code text NOT NULL,
  outcome_code text NOT NULL,
  theme_id text NOT NULL,
  title_en text NOT NULL,
  title_hi text NOT NULL DEFAULT '',
  learning_objective_en text NOT NULL,
  learning_objective_hi text NOT NULL DEFAULT '',
  materials text NOT NULL DEFAULT '',
  teacher_prep text NOT NULL DEFAULT '',
  intro_prompt_en text NOT NULL DEFAULT '',
  intro_prompt_hi text NOT NULL DEFAULT '',
  hands_on_activity_en text NOT NULL DEFAULT '',
  hands_on_activity_hi text NOT NULL DEFAULT '',
  recap_question_en text NOT NULL DEFAULT '',
  recap_question_hi text NOT NULL DEFAULT '',
  observation_guidance_en text NOT NULL DEFAULT '',
  duration_min integer NOT NULL DEFAULT 25 CHECK (duration_min > 0),
  language text NOT NULL DEFAULT 'bilingual' CHECK (language IN ('en', 'hi', 'bilingual')),
  interaction_mode text NOT NULL DEFAULT 'both' CHECK (interaction_mode IN ('teacher-led', 'touchscreen', 'both')),
  game_slug text NOT NULL DEFAULT '',
  enabled_steps jsonb NOT NULL DEFAULT '["teacher-intro","audio-pronunciation","interactive-game","hands-on-activity","teacher-reflection"]'::jsonb,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.curriculum_lesson_plans TO authenticated;
GRANT ALL ON public.curriculum_lesson_plans TO service_role;
ALTER TABLE public.curriculum_lesson_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY lesson_plans_staff_read ON public.curriculum_lesson_plans
  FOR SELECT TO authenticated
  USING (
    public.has_role((SELECT auth.uid()), 'owner'::public.app_role)
    OR public.has_role((SELECT auth.uid()), 'teacher'::public.app_role)
  );

CREATE POLICY lesson_plans_owner_all ON public.curriculum_lesson_plans
  FOR ALL TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'owner'::public.app_role))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'owner'::public.app_role));

CREATE POLICY lesson_plans_teacher_custom_write ON public.curriculum_lesson_plans
  FOR INSERT TO authenticated
  WITH CHECK (
    is_source_prescribed = false
    AND created_by = (SELECT auth.uid())
    AND public.has_role((SELECT auth.uid()), 'teacher'::public.app_role)
  );

CREATE POLICY lesson_plans_teacher_custom_update ON public.curriculum_lesson_plans
  FOR UPDATE TO authenticated
  USING (
    is_source_prescribed = false
    AND created_by = (SELECT auth.uid())
    AND public.has_role((SELECT auth.uid()), 'teacher'::public.app_role)
  )
  WITH CHECK (
    is_source_prescribed = false
    AND created_by = (SELECT auth.uid())
  );

-- 5. Child Portfolios (artwork, drawings, activity photos, project work, notes, game evidence)
CREATE TABLE IF NOT EXISTS public.child_portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id uuid REFERENCES public.students(id) ON DELETE CASCADE,
  theme_id text NOT NULL,
  outcome_code text NOT NULL DEFAULT '',
  entry_type text NOT NULL CHECK (entry_type IN ('artwork', 'drawing', 'photo', 'project', 'game_evidence', 'note')),
  title text NOT NULL,
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 1000),
  media_url text,
  session_id uuid REFERENCES public.sessions(id) ON DELETE SET NULL,
  recorded_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS child_portfolios_class_idx ON public.child_portfolios (class_id, created_at DESC);
CREATE INDEX IF NOT EXISTS child_portfolios_student_idx ON public.child_portfolios (student_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.child_portfolios TO authenticated;
GRANT ALL ON public.child_portfolios TO service_role;
ALTER TABLE public.child_portfolios ENABLE ROW LEVEL SECURITY;

CREATE POLICY portfolios_staff_read ON public.child_portfolios
  FOR SELECT TO authenticated
  USING (
    public.has_role((SELECT auth.uid()), 'owner'::public.app_role)
    OR public.can_access_class(class_id)
  );

CREATE POLICY portfolios_staff_write ON public.child_portfolios
  FOR ALL TO authenticated
  USING (
    public.has_role((SELECT auth.uid()), 'owner'::public.app_role)
    OR (recorded_by = (SELECT auth.uid()) AND public.can_access_class(class_id))
  )
  WITH CHECK (
    public.has_role((SELECT auth.uid()), 'owner'::public.app_role)
    OR (recorded_by = (SELECT auth.uid()) AND public.can_access_class(class_id))
  );
