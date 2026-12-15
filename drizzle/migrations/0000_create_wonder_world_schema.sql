CREATE TYPE public.app_role AS ENUM ('owner', 'teacher');
GRANT USAGE ON TYPE public.app_role TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_role(u uuid, r public.app_role)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  RETURN u = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.user_roles x
      JOIN public.profiles p ON p.id = x.user_id
      WHERE x.user_id = u AND x.role = r AND p.is_active
    );
END
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_class(c uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  RETURN public.has_role(auth.uid(), 'owner'::public.app_role)
    OR (public.has_role(auth.uid(), 'teacher'::public.app_role)
      AND EXISTS (SELECT 1 FROM public.class_teachers t WHERE t.class_id = c AND t.user_id = auth.uid()));
END
$$;
REVOKE ALL ON FUNCTION public.can_access_class(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_class(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_session(s uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.sessions x
    WHERE x.id = s AND public.can_access_class(x.class_id)
  );
END
$$;
REVOKE ALL ON FUNCTION public.can_access_session(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_session(uuid) TO authenticated, service_role;

CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, display_name text NOT NULL, is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role; REVOKE UPDATE ON public.profiles FROM authenticated; GRANT UPDATE (display_name) ON public.profiles TO authenticated;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.has_role(auth.uid(), 'owner'::public.app_role));
CREATE POLICY profiles_update ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, role public.app_role NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (user_id, role));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated; GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY roles_read ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.school_settings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_name text NOT NULL DEFAULT 'Wonder World Preschool', academic_year text NOT NULL DEFAULT '2026–2027', enabled_languages text[] NOT NULL DEFAULT ARRAY['en','hi']::text[], data_retention_months integer NOT NULL DEFAULT 24 CHECK (data_retention_months BETWEEN 1 AND 120));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.school_settings TO authenticated; GRANT ALL ON public.school_settings TO service_role;
ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY school_read ON public.school_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role) OR public.has_role(auth.uid(), 'teacher'::public.app_role));
CREATE POLICY school_owner ON public.school_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.classes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, age_group text NOT NULL CHECK (age_group IN ('2-3','3-4','4-6')), section text);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.classes TO authenticated; GRANT ALL ON public.classes TO service_role;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY classes_read ON public.classes FOR SELECT TO authenticated USING (public.can_access_class(id));
CREATE POLICY classes_owner ON public.classes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.class_teachers (class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE, user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL, PRIMARY KEY (class_id,user_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_teachers TO authenticated; GRANT ALL ON public.class_teachers TO service_role;
ALTER TABLE public.class_teachers ENABLE ROW LEVEL SECURITY;
CREATE POLICY teachers_read ON public.class_teachers FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'::public.app_role));
CREATE POLICY teachers_owner ON public.class_teachers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.students (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, display_name text NOT NULL, class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT, active boolean NOT NULL DEFAULT true);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated; GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY students_read ON public.students FOR SELECT TO authenticated USING (public.can_access_class(class_id));
CREATE POLICY students_owner ON public.students FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.games (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE, title_en text NOT NULL, title_hi text NOT NULL, topic text NOT NULL, age_min integer NOT NULL CHECK (age_min BETWEEN 2 AND 6), age_max integer NOT NULL CHECK (age_max BETWEEN age_min AND 6), est_minutes integer NOT NULL DEFAULT 5 CHECK (est_minutes BETWEEN 1 AND 15), languages text[] NOT NULL DEFAULT ARRAY['en','hi']::text[], offline_capable boolean NOT NULL DEFAULT true, status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')), approved_by uuid REFERENCES public.profiles(id), approved_at timestamptz, config jsonb NOT NULL DEFAULT '{}'::jsonb);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.games TO authenticated; GRANT ALL ON public.games TO service_role;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
CREATE POLICY games_read ON public.games FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role) OR (status = 'published' AND public.has_role(auth.uid(), 'teacher'::public.app_role)));
CREATE POLICY games_owner ON public.games FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.assignments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), game_id uuid NOT NULL REFERENCES public.games(id) ON DELETE CASCADE, class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE, week_start date NOT NULL, assigned_by uuid REFERENCES public.profiles(id), UNIQUE (game_id,class_id,week_start));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assignments TO authenticated; GRANT ALL ON public.assignments TO service_role;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY assignments_read ON public.assignments FOR SELECT TO authenticated USING (public.can_access_class(class_id));
CREATE POLICY assignments_owner ON public.assignments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), class_id uuid NOT NULL REFERENCES public.classes(id), teacher_id uuid NOT NULL REFERENCES public.profiles(id), game_id uuid NOT NULL REFERENCES public.games(id), language text NOT NULL CHECK (language IN ('en','hi')), mode text NOT NULL CHECK (mode IN ('solo','pairs','teacher_led')), status text NOT NULL DEFAULT 'live' CHECK (status IN ('live','paused','ended')), started_at timestamptz NOT NULL DEFAULT now(), ended_at timestamptz, completed boolean NOT NULL DEFAULT false, paused_total_ms bigint NOT NULL DEFAULT 0);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sessions TO authenticated; GRANT ALL ON public.sessions TO service_role;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY sessions_read ON public.sessions FOR SELECT TO authenticated USING (public.can_access_class(class_id));
CREATE POLICY sessions_write ON public.sessions FOR INSERT TO authenticated WITH CHECK (teacher_id = auth.uid() AND public.can_access_class(class_id));
CREATE POLICY sessions_update ON public.sessions FOR UPDATE TO authenticated USING (teacher_id = auth.uid() AND public.can_access_class(class_id)) WITH CHECK (teacher_id = auth.uid() AND public.can_access_class(class_id));
CREATE POLICY sessions_owner ON public.sessions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.session_students (session_id uuid NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE, student_id uuid NOT NULL REFERENCES public.students(id), PRIMARY KEY (session_id,student_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.session_students TO authenticated; GRANT ALL ON public.session_students TO service_role;
ALTER TABLE public.session_students ENABLE ROW LEVEL SECURITY;
CREATE POLICY ss_read ON public.session_students FOR SELECT TO authenticated USING (public.can_access_session(session_id));
CREATE POLICY ss_teacher ON public.session_students FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.sessions s WHERE s.id = session_id AND s.teacher_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.sessions s WHERE s.id = session_id AND s.teacher_id = auth.uid()));

CREATE TABLE public.responses (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE, student_id uuid REFERENCES public.students(id), task_index integer NOT NULL CHECK (task_index >= 0), attempts integer NOT NULL DEFAULT 1, correct boolean NOT NULL DEFAULT false, time_ms integer NOT NULL DEFAULT 0, skill_tag text NOT NULL);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.responses TO authenticated; GRANT ALL ON public.responses TO service_role;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY response_read ON public.responses FOR SELECT TO authenticated USING (public.can_access_session(session_id));
CREATE POLICY response_teacher ON public.responses FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.sessions s WHERE s.id = session_id AND s.teacher_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.sessions s WHERE s.id = session_id AND s.teacher_id = auth.uid()));

CREATE TABLE public.observations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE, student_id uuid REFERENCES public.students(id), teacher_id uuid NOT NULL REFERENCES public.profiles(id), note text NOT NULL CHECK (char_length(note) <= 1000), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.observations TO authenticated; GRANT ALL ON public.observations TO service_role;
ALTER TABLE public.observations ENABLE ROW LEVEL SECURITY;
CREATE POLICY obs_read ON public.observations FOR SELECT TO authenticated USING (public.can_access_session(session_id));
CREATE POLICY obs_teacher ON public.observations FOR ALL TO authenticated USING (teacher_id = auth.uid() AND public.can_access_session(session_id)) WITH CHECK (teacher_id = auth.uid() AND public.can_access_session(session_id));

CREATE TABLE public.devices (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), label text NOT NULL UNIQUE, device_type text NOT NULL DEFAULT 'tablet', status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','in_use','needs_attention')), issue_notes text, last_checked date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.devices TO authenticated; GRANT ALL ON public.devices TO service_role;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
CREATE POLICY device_staff_read ON public.devices FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role) OR public.has_role(auth.uid(), 'teacher'::public.app_role));
CREATE POLICY device_owner ON public.devices FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.adult_pin_credentials (profile_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, pin_hash text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.adult_pin_credentials TO authenticated; GRANT ALL ON public.adult_pin_credentials TO service_role;
ALTER TABLE public.adult_pin_credentials ENABLE ROW LEVEL SECURITY;
CREATE POLICY pin_self ON public.adult_pin_credentials FOR ALL TO authenticated USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

CREATE TABLE public.device_issues (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), device_id uuid NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE, reported_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT, description text NOT NULL CHECK (char_length(description) <= 1000), status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved')), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.device_issues TO authenticated; GRANT ALL ON public.device_issues TO service_role;
ALTER TABLE public.device_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY device_issues_staff_read ON public.device_issues FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role) OR reported_by = auth.uid());
CREATE POLICY device_issues_teacher_insert ON public.device_issues FOR INSERT TO authenticated WITH CHECK (reported_by = auth.uid() AND public.has_role(auth.uid(), 'teacher'::public.app_role));
CREATE POLICY device_issues_owner_manage ON public.device_issues FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.device_routine_checks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), routine_period text NOT NULL CHECK (routine_period IN ('before_class','during_class','after_class','weekly','monthly')), item_key text NOT NULL, completed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL, completed_on date NOT NULL DEFAULT current_date, completed boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (routine_period,item_key,completed_on));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.device_routine_checks TO authenticated; GRANT ALL ON public.device_routine_checks TO service_role;
ALTER TABLE public.device_routine_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY device_checks_owner_manage ON public.device_routine_checks FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE TABLE public.activity_log (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor uuid REFERENCES public.profiles(id) ON DELETE SET NULL, action text NOT NULL, entity text NOT NULL, entity_id uuid, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activity_log TO authenticated; GRANT ALL ON public.activity_log TO service_role;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY activity_owner_read ON public.activity_log FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'owner'::public.app_role));
CREATE POLICY activity_staff_insert ON public.activity_log FOR INSERT TO authenticated WITH CHECK (actor = auth.uid() AND (public.has_role(auth.uid(), 'owner'::public.app_role) OR public.has_role(auth.uid(), 'teacher'::public.app_role)));

CREATE OR REPLACE FUNCTION public.is_first_owner_setup() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$ SELECT NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'owner'::public.app_role) $$;
REVOKE ALL ON FUNCTION public.is_first_owner_setup() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_first_owner_setup() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_profile_for_new_adult() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN INSERT INTO public.profiles(id,display_name) VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data->>'display_name',''), NEW.email, 'School adult')) ON CONFLICT (id) DO NOTHING; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.create_profile_for_new_adult() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER wonder_world_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_profile_for_new_adult();

CREATE OR REPLACE FUNCTION public.assign_first_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN IF NEW.email_confirmed_at IS NOT NULL THEN PERFORM pg_advisory_xact_lock(hashtext('wonder-world-first-owner')); IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'owner'::public.app_role) THEN INSERT INTO public.user_roles(user_id,role) VALUES (NEW.id, 'owner'::public.app_role) ON CONFLICT DO NOTHING; END IF; END IF; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.assign_first_owner() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER wonder_world_first_verified_owner AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_first_owner();

CREATE INDEX device_issues_status_idx ON public.device_issues(status,created_at DESC);
CREATE INDEX activity_log_created_idx ON public.activity_log(created_at DESC);
CREATE INDEX activity_log_actor_idx ON public.activity_log(actor);
CREATE INDEX assignments_assigned_by_idx ON public.assignments(assigned_by);
CREATE INDEX assignments_class_id_idx ON public.assignments(class_id);
CREATE INDEX class_teachers_assigned_by_idx ON public.class_teachers(assigned_by);
CREATE INDEX class_teachers_user_id_idx ON public.class_teachers(user_id);
CREATE INDEX device_issues_device_id_idx ON public.device_issues(device_id);
CREATE INDEX device_issues_reported_by_idx ON public.device_issues(reported_by);
CREATE INDEX device_routine_checks_completed_by_idx ON public.device_routine_checks(completed_by);
CREATE INDEX games_approved_by_idx ON public.games(approved_by);
CREATE INDEX observations_session_id_idx ON public.observations(session_id);
CREATE INDEX observations_student_id_idx ON public.observations(student_id);
CREATE INDEX observations_teacher_id_idx ON public.observations(teacher_id);
CREATE INDEX responses_session_id_idx ON public.responses(session_id);
CREATE INDEX responses_student_id_idx ON public.responses(student_id);
CREATE INDEX session_students_student_id_idx ON public.session_students(student_id);
CREATE INDEX sessions_class_id_idx ON public.sessions(class_id);
CREATE INDEX sessions_game_id_idx ON public.sessions(game_id);
CREATE INDEX sessions_teacher_id_idx ON public.sessions(teacher_id);
CREATE INDEX students_class_id_idx ON public.students(class_id);

INSERT INTO public.school_settings(id,school_name) VALUES ('00000000-0000-4000-8000-000000000001','Wonder World Preschool');
INSERT INTO public.classes(id,name,age_group,section) VALUES ('00000000-0000-4000-8000-000000000101','Toddler Group','2-3','Toddlers'), ('00000000-0000-4000-8000-000000000102','Nursery A','3-4','Nursery'), ('00000000-0000-4000-8000-000000000103','KG-1 Blue','4-6','KG-1 Blue');
INSERT INTO public.students(id,code,display_name,class_id) VALUES
('00000000-0000-4000-8000-000000002001','W-101','Learner 101','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002002','W-102','Learner 102','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002003','W-103','Learner 103','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002004','W-104','Learner 104','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002005','W-105','Learner 105','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002006','W-106','Learner 106','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002007','W-107','Learner 107','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002008','W-108','Learner 108','00000000-0000-4000-8000-000000000101'),('00000000-0000-4000-8000-000000002009','W-109','Learner 109','00000000-0000-4000-8000-000000000102'),('00000000-0000-4000-8000-000000002010','W-110','Learner 110','00000000-0000-4000-8000-000000000102'),('00000000-0000-4000-8000-000000002011','W-111','Learner 111','00000000-0000-4000-8000-000000000102'),('00000000-0000-4000-8000-000000002012','W-112','Learner 112','00000000-0000-4000-8000-000000000102'),('00000000-0000-4000-8000-000000002013','W-113','Learner 113','00000000-0000-4000-8000-000000000102'),('00000000-0000-4000-8000-000000002014','W-114','Learner 114','00000000-0000-4000-8000-000000000102'),('00000000-0000-4000-8000-000000002015','W-115','Learner 115','00000000-0000-4000-8000-000000000103'),('00000000-0000-4000-8000-000000002016','W-116','Learner 116','00000000-0000-4000-8000-000000000103'),('00000000-0000-4000-8000-000000002017','W-117','Learner 117','00000000-0000-4000-8000-000000000103'),('00000000-0000-4000-8000-000000002018','W-118','Learner 118','00000000-0000-4000-8000-000000000103'),('00000000-0000-4000-8000-000000002019','W-119','Learner 119','00000000-0000-4000-8000-000000000103'),('00000000-0000-4000-8000-000000002020','W-120','Learner 120','00000000-0000-4000-8000-000000000103');
INSERT INTO public.games(id,slug,title_en,title_hi,topic,age_min,age_max,est_minutes,status) VALUES
('00000000-0000-4000-8000-000000003001','find-colour','Find the Colour','रंग खोजो','Colours and shapes',2,3,4,'published'),('00000000-0000-4000-8000-000000003002','animal-sounds','Animal Sounds','जानवरों की आवाज़ें','Words/animals/nature',2,3,4,'published'),('00000000-0000-4000-8000-000000003003','shape-match','Shape Match','आकार मिलान','Colours and shapes',2,4,5,'published'),('00000000-0000-4000-8000-000000003004','count-objects','Count the Objects','चीज़ें गिनो','Early numbers',3,6,5,'published'),('00000000-0000-4000-8000-000000003005','find-letter','Find the Letter','अक्षर खोजो','Letters and sounds',4,6,5,'published'),('00000000-0000-4000-8000-000000003006','memory-match','Memory Match','याददाश्त मिलान','Memory/patterns/puzzles',4,6,6,'published'),('00000000-0000-4000-8000-000000003007','complete-pattern','Complete the Pattern','पैटर्न पूरा करो','Memory/patterns/puzzles',4,6,5,'published'),('00000000-0000-4000-8000-000000003008','animal-homes','Animal Homes','जानवरों के घर','Words/animals/nature',3,6,5,'published'),('00000000-0000-4000-8000-000000003009','story-sequence','Story Sequence','कहानी क्रम','Stories/music/art',4,6,6,'published'),('00000000-0000-4000-8000-000000003010','digital-colouring','Digital Colouring','डिजिटल रंग भरो','Stories/music/art',2,6,5,'published'),('00000000-0000-4000-8000-000000003011','garden-helper','Garden Helper','बगीचे के सहायक','Early science',4,6,5,'draft'),('00000000-0000-4000-8000-000000003012','everyday-sounds','Everyday Sounds','रोज़मर्रा की आवाज़ें','Life skills',3,6,4,'draft');
INSERT INTO public.assignments(game_id,class_id,week_start) VALUES ('00000000-0000-4000-8000-000000003001','00000000-0000-4000-8000-000000000101',date_trunc('week',current_date)::date),('00000000-0000-4000-8000-000000003002','00000000-0000-4000-8000-000000000101',date_trunc('week',current_date)::date),('00000000-0000-4000-8000-000000003004','00000000-0000-4000-8000-000000000102',date_trunc('week',current_date)::date),('00000000-0000-4000-8000-000000003003','00000000-0000-4000-8000-000000000102',date_trunc('week',current_date)::date),('00000000-0000-4000-8000-000000003005','00000000-0000-4000-8000-000000000103',date_trunc('week',current_date)::date),('00000000-0000-4000-8000-000000003006','00000000-0000-4000-8000-000000000103',date_trunc('week',current_date)::date);
INSERT INTO public.devices(label,status,issue_notes,last_checked) VALUES ('Tablet 01','available',NULL,current_date),('Tablet 02','available',NULL,current_date),('Tablet 03','available',NULL,current_date),('Tablet 04','needs_attention','Charging fault',current_date-2),('Tablet 05','available',NULL,current_date),('Tablet 06','available',NULL,current_date),('Tablet 07','needs_attention','Touchscreen check needed',current_date-4),('Smart board','available',NULL,current_date);
INSERT INTO public.activity_log(actor,action,entity,entity_id,created_at) VALUES (NULL,'school_created','school_settings','00000000-0000-4000-8000-000000000001',now()-interval '20 days'),(NULL,'students_imported','students',NULL,now()-interval '17 days'),(NULL,'games_published','games',NULL,now()-interval '14 days'),(NULL,'weekly_assignment_created','assignments',NULL,now()-interval '8 days');