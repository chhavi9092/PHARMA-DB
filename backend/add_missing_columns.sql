-- Run this in your Supabase SQL Editor to add the missing columns to list_requests

ALTER TABLE list_requests
  ADD COLUMN IF NOT EXISTS requester_name TEXT,
  ADD COLUMN IF NOT EXISTS assigned_to TEXT;

-- For list_versions, optionally add standard tracking columns if they are missing
ALTER TABLE list_versions
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS created_by TEXT;
