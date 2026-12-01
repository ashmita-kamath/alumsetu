-- 005: events no longer have a seat limit (kept to the problem statement:
-- "alumni meetups, online webinars, panel discussions" with registration, no capacity).
-- The app stopped using the column before this migration, so running it is optional
-- and safe at any time. Safe to run more than once.
ALTER TABLE events DROP COLUMN IF EXISTS capacity;
