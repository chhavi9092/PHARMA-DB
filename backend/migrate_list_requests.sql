-- Run this in Supabase SQL Editor to add the new Request Context columns
-- to the existing list_requests table

ALTER TABLE list_requests
  ADD COLUMN IF NOT EXISTS criteria  TEXT,
  ADD COLUMN IF NOT EXISTS priority  TEXT DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
  ADD COLUMN IF NOT EXISTS due_date  DATE;

-- Optional: add comments for documentation
COMMENT ON COLUMN list_requests.criteria IS 'Specific filtering criteria or requirements for the list (e.g. Tier 1, North territory)';
COMMENT ON COLUMN list_requests.priority IS 'Urgency level: Low, Medium, or High';
COMMENT ON COLUMN list_requests.due_date  IS 'When the list is needed by';
