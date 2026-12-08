DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'yatras'
      AND column_name = 'destination_location'
  ) THEN
    ALTER TABLE yatras ALTER COLUMN destination_location DROP NOT NULL;
  END IF;
END
$$;
