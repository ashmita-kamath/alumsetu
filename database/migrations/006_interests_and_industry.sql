-- 006: better AI matching (problem statement: "suggest connections between students
-- and alumni with similar interests or career paths, industry, and skills").
--   – students and alumni pick interests from a fixed list (see server/src/data/profileOptions.js)
--   – students can name the industry they want to work in
-- Safe to run more than once.
ALTER TABLE student_profiles ADD COLUMN IF NOT EXISTS interests       TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE student_profiles ADD COLUMN IF NOT EXISTS target_industry VARCHAR(100);
ALTER TABLE alumni_profiles  ADD COLUMN IF NOT EXISTS interests       TEXT[] NOT NULL DEFAULT '{}';
