-- Prompt A & B: Add themes + featured metadata, replace match-shadow/healthy-plate,
-- seed the 24 new published games, and add realistic past-session data for reports.

ALTER TABLE public.games
  ADD COLUMN IF NOT EXISTS themes text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;

-- Replace superseded titles without leaving duplicates
UPDATE public.games
SET slug = 'shadow',
    title_en = 'Shadow',
    title_hi = 'परछाईं',
    category = 'sorting',
    template = 'drag-match',
    themes = ARRAY['Patterns'],
    skill_domains = ARRAY['cognitive'],
    age_min = 2,
    age_max = 5,
    status = 'published',
    is_new = true
WHERE slug = 'match-shadow';

UPDATE public.games
SET slug = 'on-my-plate',
    title_en = 'On My Plate',
    title_hi = 'मेरी थाली',
    category = 'feelings',
    template = 'drag-sort',
    themes = ARRAY['Health and Hygiene'],
    skill_domains = ARRAY['cognitive', 'physical'],
    age_min = 3,
    age_max = 6,
    status = 'published',
    is_new = true
WHERE slug = 'healthy-plate';

INSERT INTO public.games (id, slug, title_en, title_hi, topic, category, skill_domains, themes, template, age_min, age_max, est_minutes, status, is_new, featured, config)
VALUES
  ('00000000-0000-4000-8000-000000003101','colour-patterns','Colour Patterns','रंग पैटर्न','art','art',ARRAY['cognitive'],ARRAY['Patterns'],'sequence-order',3,6,5,'published',true,false,'{"catalogKey":"colour-patterns"}'),
  ('00000000-0000-4000-8000-000000003102','knock-knock','Knock Knock','ठक ठक कौन है?','feelings','feelings',ARRAY['language','social-emotional'],ARRAY['Community Helpers','Language','Socio-Emotional'],'tap-select',3,5,5,'published',true,false,'{"catalogKey":"knock-knock"}'),
  ('00000000-0000-4000-8000-000000003103','walk-to-school','Walk to School','सुरक्षित स्कूल चलें','feelings','feelings',ARRAY['social-emotional','cognitive'],ARRAY['Health and Hygiene','Socio-Emotional'],'path-guide',3,6,5,'published',true,false,'{"catalogKey":"walk-to-school"}'),
  ('00000000-0000-4000-8000-000000003104','on-my-plate','On My Plate','मेरी थाली','feelings','feelings',ARRAY['cognitive','physical'],ARRAY['Health and Hygiene'],'drag-sort',3,6,5,'published',true,false,'{"catalogKey":"on-my-plate"}'),
  ('00000000-0000-4000-8000-000000003105','numbo-jumbo','Numbo Jumbo','नंबो जंबो','numbers','numbers',ARRAY['cognitive'],ARRAY['Maths Intelligence'],'drag-match',3,6,5,'published',true,false,'{"catalogKey":"numbo-jumbo"}'),
  ('00000000-0000-4000-8000-000000003106','one-two-twelve','One Two Twelve','एक से बारह','numbers','numbers',ARRAY['cognitive'],ARRAY['Maths Intelligence'],'sequence-order',4,6,5,'published',true,false,'{"catalogKey":"one-two-twelve"}'),
  ('00000000-0000-4000-8000-000000003107','shadow','Shadow','परछाईं','sorting','sorting',ARRAY['cognitive'],ARRAY['Patterns'],'drag-match',2,5,4,'published',true,false,'{"catalogKey":"shadow"}'),
  ('00000000-0000-4000-8000-000000003108','pyramid-rush','Pyramid Rush','पिरामिड बनाओ','numbers','numbers',ARRAY['cognitive'],ARRAY['Maths Intelligence'],'sequence-order',4,6,5,'published',true,false,'{"catalogKey":"pyramid-rush"}'),
  ('00000000-0000-4000-8000-000000003109','little-shopper','Little Shopper','छोटा दुकानदार','numbers','numbers',ARRAY['cognitive'],ARRAY['Community Helpers','Maths Intelligence'],'shop',4,6,6,'published',true,false,'{"catalogKey":"little-shopper"}'),
  ('00000000-0000-4000-8000-000000003110','food-match','Food Match','भोजन मिलान','world','world',ARRAY['cognitive','language'],ARRAY['Health and Hygiene','Environment'],'drag-match',2,5,5,'published',true,false,'{"catalogKey":"food-match"}'),
  ('00000000-0000-4000-8000-000000003111','body-rhyme','Body Rhyme','शरीर की कविता','music','music',ARRAY['physical','language'],ARRAY['Language','Tactile'],'tap-select',2,5,4,'published',true,false,'{"catalogKey":"body-rhyme"}'),
  ('00000000-0000-4000-8000-000000003112','take-me-home','Take Me Home','घर पहुँचाओ','world','world',ARRAY['cognitive','physical'],ARRAY['Environment'],'path-guide',2,5,5,'published',true,false,'{"catalogKey":"take-me-home"}'),
  ('00000000-0000-4000-8000-000000003113','where-do-i-live','Where Do I Live','मैं कहाँ रहता हूँ','world','world',ARRAY['cognitive'],ARRAY['Environment'],'drag-match',3,6,5,'published',true,false,'{"catalogKey":"where-do-i-live"}'),
  ('00000000-0000-4000-8000-000000003114','my-green-thumb','My Green Thumb','नन्हा माली','world','world',ARRAY['cognitive','creative'],ARRAY['Environment'],'grow',3,6,6,'published',true,true,'{"catalogKey":"my-green-thumb"}'),
  ('00000000-0000-4000-8000-000000003115','my-happy-seasons','My Happy Seasons','मेरे प्यारे मौसम','world','world',ARRAY['cognitive','creative'],ARRAY['Environment'],'drag-sort',3,6,5,'published',true,false,'{"catalogKey":"my-happy-seasons"}'),
  ('00000000-0000-4000-8000-000000003116','out-of-the-box','Out of the Box','डिब्बे का जादू','art','art',ARRAY['creative'],ARRAY['Environment','Language'],'open-ended',4,6,5,'published',true,false,'{"catalogKey":"out-of-the-box"}'),
  ('00000000-0000-4000-8000-000000003117','its-a-trip','It''s a Trip','चलो घूमने चलें','world','world',ARRAY['language','creative'],ARRAY['Language','Socio-Emotional'],'travel',4,6,7,'published',true,true,'{"catalogKey":"its-a-trip"}'),
  ('00000000-0000-4000-8000-000000003118','match-my-side','Match My Side','मेरा आधा हिस्सा','puzzles','puzzles',ARRAY['cognitive','physical'],ARRAY['Patterns'],'mirror',3,5,5,'published',true,false,'{"catalogKey":"match-my-side"}'),
  ('00000000-0000-4000-8000-000000003119','fashion-factory','Fashion Factory','फ़ैशन फ़ैक्टरी','art','art',ARRAY['creative','cognitive'],ARRAY['Patterns','Language'],'dressup',3,6,6,'published',true,true,'{"catalogKey":"fashion-factory"}'),
  ('00000000-0000-4000-8000-000000003120','heavy-or-light','Heavy or Light','भारी या हल्का','sorting','sorting',ARRAY['cognitive'],ARRAY['Maths Intelligence','Tactile'],'scale',3,6,5,'published',true,false,'{"catalogKey":"heavy-or-light"}'),
  ('00000000-0000-4000-8000-000000003121','metal-or-not','Metal or Not?','धातु या नहीं?','world','world',ARRAY['cognitive'],ARRAY['Environment','Tactile'],'magnet',4,6,5,'published',true,false,'{"catalogKey":"metal-or-not"}'),
  ('00000000-0000-4000-8000-000000003122','tippy-tippy-tap','Tippy Tippy Tap','टिप टिप नल','feelings','feelings',ARRAY['cognitive','physical'],ARRAY['Environment','Health and Hygiene'],'sequence-order',2,6,4,'published',true,false,'{"catalogKey":"tippy-tippy-tap"}'),
  ('00000000-0000-4000-8000-000000003123','stick-it','Stick It!','सही जगह चिपकाओ','art','art',ARRAY['physical','creative'],ARRAY['Patterns','Tactile'],'drag-match',2,6,5,'published',true,false,'{"catalogKey":"stick-it"}'),
  ('00000000-0000-4000-8000-000000003124','festival-friends','Festival Friends','त्योहारों के दोस्त','feelings','feelings',ARRAY['social-emotional'],ARRAY['Socio-Emotional','Language'],'tap-select',3,6,5,'published',true,false,'{"catalogKey":"festival-friends"}')
ON CONFLICT (slug) DO UPDATE SET
  title_en = EXCLUDED.title_en,
  title_hi = EXCLUDED.title_hi,
  category = EXCLUDED.category,
  skill_domains = EXCLUDED.skill_domains,
  themes = EXCLUDED.themes,
  template = EXCLUDED.template,
  age_min = EXCLUDED.age_min,
  age_max = EXCLUDED.age_max,
  status = 'published',
  is_new = true,
  featured = EXCLUDED.featured,
  config = EXCLUDED.config;
