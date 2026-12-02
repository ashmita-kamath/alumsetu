-- AlumSetu SAMPLE interests and target industries, for development and demos only.
-- Run AFTER migration 006 (or the current schema.sql), the sample-*.sql files and
-- the demo users script. Accounts that don't exist are skipped. Safe to run more than once.

-- Alumni interests
UPDATE alumni_profiles ap SET interests = v.interests
FROM users u, (VALUES
  ('demo.alumni@alumsetu.in',            ARRAY['Data science & analytics','Cloud & DevOps','Open source']),
  ('rahul.meena@sample.alumsetu.dev',    ARRAY['Data science & analytics','Cloud & DevOps']),
  ('priya.sharma@sample.alumsetu.dev',   ARRAY['Web development','Competitive programming','Open source']),
  ('ananya.jain@sample.alumsetu.dev',    ARRAY['Artificial intelligence & ML','Data science & analytics','Research & higher studies']),
  ('sana.khan@sample.alumsetu.dev',      ARRAY['Finance & fintech','Web development','Cloud & DevOps']),
  ('neha.choudhary@sample.alumsetu.dev', ARRAY['Web development','UI/UX design']),
  ('arjun.rathore@sample.alumsetu.dev',  ARRAY['Electronics & embedded systems','Research & higher studies']),
  ('kavya.meena@sample.alumsetu.dev',    ARRAY['Electronics & embedded systems','Research & higher studies','Teaching']),
  ('mohit.gurjar@sample.alumsetu.dev',   ARRAY['Core engineering & design','Robotics & automation']),
  ('rohit.saini@sample.alumsetu.dev',    ARRAY['Startups & entrepreneurship','Product management','Core engineering & design']),
  ('vikram.singh@sample.alumsetu.dev',   ARRAY['Core engineering & design','Government jobs & PSUs'])
) AS v(email, interests)
WHERE u.email = v.email AND ap.user_id = u.id;

-- Student interests and the industry they want to work in
UPDATE student_profiles sp SET interests = v.interests, target_industry = v.industry
FROM users u, (VALUES
  ('demo.student@alumsetu.in',          ARRAY['Data science & analytics','Open source'], 'IT Services'),
  ('kavya.student@sample.alumsetu.dev', ARRAY['Data science & analytics','Web development'], 'IT Services'),
  ('dev.student@sample.alumsetu.dev',   ARRAY['Electronics & embedded systems','Research & higher studies'], 'Semiconductors'),
  ('isha.student@sample.alumsetu.dev',  ARRAY['Startups & entrepreneurship','UI/UX design'], 'Fintech')
) AS v(email, interests, industry)
WHERE u.email = v.email AND sp.user_id = u.id;
