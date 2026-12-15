-- Additive migration for Preschool-I Curriculum Mappings & Theme Library (Sections A-F)
-- Preserves all existing tables, sessions, students, responses, observations, and RLS policies.

ALTER TABLE public.games
  ADD COLUMN IF NOT EXISTS curriculum_goal TEXT,
  ADD COLUMN IF NOT EXISTS competency_code TEXT,
  ADD COLUMN IF NOT EXISTS curriculum_themes TEXT[] DEFAULT '{}'::TEXT[];

ALTER TABLE public.observations
  ADD COLUMN IF NOT EXISTS competency_code TEXT,
  ADD COLUMN IF NOT EXISTS quarter_tag TEXT,
  ADD COLUMN IF NOT EXISTS rating TEXT;

-- Upsert the 19 rebuilt Colour, 2D/3D Shape, and Theme A-F activities so fresh or existing DBs stay aligned.
INSERT INTO public.games (slug, title_en, title_hi, category, skill_domains, age_min, age_max, est_minutes, template, topic, status, offline_capable, tags, themes, is_new, featured, curriculum_goal, competency_code, curriculum_themes, config)
VALUES
  ('match-same-colour', 'Match Same Colours', 'समान रंग मिलाओ', 'art', ARRAY['creative','cognitive'], 2, 5, 4, 'drag-match', 'art', 'published', true, ARRAY['colour','expansion'], ARRAY['Patterns','Tactile'], true, false, 'CG-2', 'C-2.1', ARRAY['colours','matching-sorting'], '{"catalogKey":"match-same-colour"}'::jsonb),
  ('find-all-colour', 'Colour Hunt', 'रंगों की खोज', 'art', ARRAY['cognitive','creative'], 2, 5, 4, 'tap-select', 'art', 'published', true, ARRAY['colour','expansion'], ARRAY['Patterns'], true, false, 'CG-2', 'C-2.1', ARRAY['colours','fruits'], '{"catalogKey":"find-all-colour"}'::jsonb),
  ('colour-name-listen', 'Listen & Pick Colour', 'सुनकर रंग चुनें', 'art', ARRAY['language','creative'], 2, 6, 4, 'tap-select', 'art', 'published', true, ARRAY['colour','bilingual'], ARRAY['Language','Patterns'], true, false, 'CG-2', 'C-2.1', ARRAY['colours','listening-speaking'], '{"catalogKey":"colour-name-listen"}'::jsonb),
  ('shapes-everyday-2d', '2D Shapes Around Us', 'आसपास की 2D आकृतियाँ', 'art', ARRAY['cognitive'], 3, 6, 5, 'drag-match', 'art', 'published', true, ARRAY['shapes','2d'], ARRAY['Patterns','Maths Intelligence'], true, false, 'CG-8', 'C-8.8', ARRAY['shapes-2d-3d','everyday-objects'], '{"catalogKey":"shapes-everyday-2d"}'::jsonb),
  ('sort-shapes-2d', 'Sort 2D Shapes', '2D आकार छाँटो', 'sorting', ARRAY['cognitive'], 3, 5, 4, 'drag-sort', 'sorting', 'published', true, ARRAY['shapes','2d'], ARRAY['Patterns','Maths Intelligence'], true, false, 'CG-8', 'C-8.8', ARRAY['shapes-2d-3d','matching-sorting'], '{"catalogKey":"sort-shapes-2d"}'::jsonb),
  ('assemble-shape-scene', 'Build with Shapes', 'आकृतियों से चित्र बनाओ', 'puzzles', ARRAY['creative','cognitive'], 3, 6, 5, 'jigsaw', 'puzzles', 'published', true, ARRAY['shapes','construction'], ARRAY['Patterns','Tactile'], true, false, 'CG-8', 'C-8.13', ARRAY['shapes-2d-3d','building-construction'], '{"catalogKey":"assemble-shape-scene"}'::jsonb),
  ('explore-3d-shapes', '3D Shapes Lab', '3D ठोस आकार खोज', 'art', ARRAY['cognitive'], 4, 6, 5, 'drag-match', 'art', 'published', true, ARRAY['shapes','3d','featured'], ARRAY['Maths Intelligence','Tactile'], true, true, 'CG-8', 'C-8.8', ARRAY['shapes-2d-3d','building-construction'], '{"catalogKey":"explore-3d-shapes"}'::jsonb),
  ('myself-family', 'Myself & My Family', 'मैं और मेरा परिवार', 'feelings', ARRAY['social-emotional','language'], 2, 5, 4, 'tap-select', 'feelings', 'published', true, ARRAY['family','myself'], ARRAY['Socio-Emotional','Language'], true, false, 'CG-4', 'C-4.1', ARRAY['myself','personal-identity','my-family','my-favorites'], '{"catalogKey":"myself-family"}'::jsonb),
  ('my-home-school', 'Home & School Corners', 'घर और स्कूल के कोने', 'sorting', ARRAY['cognitive','social-emotional'], 3, 6, 5, 'drag-sort', 'sorting', 'published', true, ARRAY['home','school'], ARRAY['Community Helpers','Socio-Emotional'], true, false, 'CG-5', 'C-5.1', ARRAY['my-school','home-rooms','neighbourhood'], '{"catalogKey":"my-home-school"}'::jsonb),
  ('birds-garden', 'Meet Our Birds', 'हमारे प्यारे पक्षी', 'world', ARRAY['cognitive','creative'], 3, 6, 4, 'tap-select', 'world', 'published', true, ARRAY['birds','nature'], ARRAY['Environment','Language'], true, false, 'CG-6', 'C-6.1', ARRAY['birds','animals'], '{"catalogKey":"birds-garden"}'::jsonb),
  ('solar-system-explorer', 'Solar System Explorer', 'सौरमंडल की सैर', 'world', ARRAY['cognitive'], 4, 6, 5, 'tap-select', 'world', 'published', true, ARRAY['space','solar-system','featured'], ARRAY['Environment'], true, true, 'CG-7', 'C-7.2', ARRAY['solar-system','observation-discovery'], '{"catalogKey":"solar-system-explorer"}'::jsonb),
  ('english-phonics-pop', 'English Phonics Pop', 'अंग्रेज़ी ध्वनि बुलबुले', 'language', ARRAY['language'], 3, 6, 4, 'pop-bubbles', 'language', 'published', true, ARRAY['phonics','english'], ARRAY['Language'], true, false, 'CG-11', 'C-11.1', ARRAY['english-letters','listening-speaking'], '{"catalogKey":"english-phonics-pop"}'::jsonb),
  ('hindi-swar-vyanjan', 'Hindi Swar & Vyanjan', 'हिंदी स्वर और व्यंजन', 'language', ARRAY['language'], 3, 6, 5, 'drag-match', 'language', 'published', true, ARRAY['hindi','swar','featured'], ARRAY['Language'], true, true, 'CG-10', 'C-10.1', ARRAY['hindi-letters','vocabulary'], '{"catalogKey":"hindi-swar-vyanjan"}'::jsonb),
  ('spatial-concepts', 'In, On, Under & Near', 'अंदर, ऊपर, नीचे और पास', 'puzzles', ARRAY['cognitive','language'], 3, 6, 4, 'tap-select', 'puzzles', 'published', true, ARRAY['spatial','math'], ARRAY['Maths Intelligence','Language'], true, false, 'CG-8', 'C-8.12', ARRAY['spatial-concepts'], '{"catalogKey":"spatial-concepts"}'::jsonb),
  ('empathy-sharing', 'Sharing & Empathy', 'बाँटना और सहानुभूति', 'feelings', ARRAY['social-emotional'], 3, 6, 4, 'story-branch', 'feelings', 'published', true, ARRAY['sel','empathy'], ARRAY['Socio-Emotional'], true, false, 'CG-4', 'C-4.7', ARRAY['friends','empathy-feelings','friendship-sharing','cooperation-turns','self-confidence','everyday-feelings'], '{"catalogKey":"empathy-sharing"}'::jsonb),
  ('fireless-cooking', 'Fireless Kitchen Fun', 'बिना आग के सुरक्षित व्यंजन', 'feelings', ARRAY['physical','cognitive'], 3, 6, 5, 'sequence-order', 'feelings', 'published', true, ARRAY['cooking','life-skills'], ARRAY['Health and Hygiene'], true, false, 'CG-1', 'C-1.1', ARRAY['fireless-cooking','healthy-eating','daily-routine'], '{"catalogKey":"fireless-cooking"}'::jsonb),
  ('transport-explorer', 'Indian Transport Explorer', 'यातायात के साधन', 'world', ARRAY['cognitive','language'], 3, 6, 5, 'drag-sort', 'world', 'published', true, ARRAY['transport','indian'], ARRAY['Environment','Community Helpers'], true, false, 'CG-7', 'C-7.1', ARRAY['transport','my-surroundings'], '{"catalogKey":"transport-explorer"}'::jsonb),
  ('sink-or-float', 'Sink or Float Lab', 'डूबेगा या तैरेगा?', 'world', ARRAY['cognitive'], 4, 6, 5, 'drag-sort', 'world', 'published', true, ARRAY['science','experiment'], ARRAY['Environment','Tactile'], true, false, 'CG-7', 'C-7.2', ARRAY['science-experiments','cause-and-effect','observation-discovery'], '{"catalogKey":"sink-or-float"}'::jsonb),
  ('poetry-rhymes-fun', 'Rhyme & Poetry Beats', 'कविता और तुकबंदी', 'music', ARRAY['language','creative'], 3, 6, 4, 'tap-select', 'music', 'published', true, ARRAY['poetry','rhymes'], ARRAY['Language','Patterns'], true, false, 'CG-10', 'C-10.1', ARRAY['poetry-concepts','stories-rhymes','music-rhythm'], '{"catalogKey":"poetry-rhymes-fun"}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET
  curriculum_goal = EXCLUDED.curriculum_goal,
  competency_code = EXCLUDED.competency_code,
  curriculum_themes = EXCLUDED.curriculum_themes;
