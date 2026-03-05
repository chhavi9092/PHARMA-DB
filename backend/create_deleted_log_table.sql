-- Run this SQL in your Supabase SQL Editor
-- Creates the deletion audit log table

CREATE TABLE IF NOT EXISTS deleted_entries_log (
    log_id          BIGSERIAL PRIMARY KEY,
    table_name      TEXT NOT NULL,              -- e.g. 'target_list_entries'
    entry_id        BIGINT NOT NULL,            -- original entry_id before deletion
    entry_data      JSONB NOT NULL,             -- full snapshot of the deleted row
    deleted_at      TIMESTAMPTZ DEFAULT NOW(),  -- exact timestamp of deletion
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookups by table name or time
CREATE INDEX IF NOT EXISTS idx_deleted_log_table ON deleted_entries_log(table_name);
CREATE INDEX IF NOT EXISTS idx_deleted_log_deleted_at ON deleted_entries_log(deleted_at DESC);
