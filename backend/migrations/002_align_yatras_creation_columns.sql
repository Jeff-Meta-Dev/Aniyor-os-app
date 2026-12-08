ALTER TABLE yatras
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS cover_image TEXT,
  ADD COLUMN IF NOT EXISTS destination VARCHAR(255),
  ADD COLUMN IF NOT EXISTS selected_month VARCHAR(32),
  ADD COLUMN IF NOT EXISTS audience VARCHAR(64) DEFAULT 'Youth',
  ADD COLUMN IF NOT EXISTS registration_access VARCHAR(64) DEFAULT 'Open Registration',
  ADD COLUMN IF NOT EXISTS services JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS payment_config JSONB DEFAULT '{}'::jsonb;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'yatras'
      AND column_name = 'destination_location'
  ) THEN
    EXECUTE 'UPDATE yatras SET destination = destination_location WHERE destination IS NULL';
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'yatras'
      AND column_name = 'location_details'
  ) THEN
    EXECUTE $query$
      UPDATE yatras
      SET
        selected_month = COALESCE(selected_month, location_details->>'month'),
        audience = COALESCE(location_details->>'audience', audience, 'Youth')
    WHERE location_details IS NOT NULL
    $query$;
  END IF;
END
$$;

ALTER TABLE yatras ALTER COLUMN destination SET NOT NULL;
