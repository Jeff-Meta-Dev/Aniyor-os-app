ALTER TYPE yatra_status ADD VALUE IF NOT EXISTS 'draft' BEFORE 'planning';
ALTER TYPE yatra_status ADD VALUE IF NOT EXISTS 'published' AFTER 'planning';
