-- 000106_add_show_devtools_setting.sql
-- Lets an instance admin opt in to the floating developer overlays
-- (TanStack Router / React Query devtools) in development builds. Defaults
-- to off so they are suppressed unless an admin turns them on.

BEGIN;

ALTER TABLE workspace_settings
	ADD COLUMN IF NOT EXISTS show_devtools BOOLEAN NOT NULL DEFAULT FALSE;

COMMIT;
