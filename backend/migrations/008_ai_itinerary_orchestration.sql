DO $$ BEGIN
    ALTER TYPE stop_category ADD VALUE 'Activity';
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS destination_knowledge_nodes (
    id TEXT PRIMARY KEY,
    parent_id TEXT REFERENCES destination_knowledge_nodes(id) ON DELETE SET NULL,
    level VARCHAR(32) NOT NULL CHECK (
        level IN ('pilgrimage_region', 'destination', 'complex_circuit', 'individual_place', 'experience_activity')
    ),
    name VARCHAR(255) NOT NULL,
    classification VARCHAR(40) NOT NULL DEFAULT 'unknown',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    internal_access_path TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE INDEX IF NOT EXISTS idx_destination_knowledge_parent
    ON destination_knowledge_nodes(parent_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_destination_knowledge_parent_name
    ON destination_knowledge_nodes(COALESCE(parent_id, ''), lower(name));

CREATE TABLE IF NOT EXISTS itinerary_research_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    yatra_id UUID NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    knowledge_base_version VARCHAR(32) NOT NULL,
    engines JSONB NOT NULL DEFAULT '[]'::jsonb,
    search_queries JSONB NOT NULL DEFAULT '[]'::jsonb,
    sources JSONB NOT NULL DEFAULT '[]'::jsonb,
    research_review JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_itinerary_research_runs_yatra
    ON itinerary_research_runs(yatra_id, created_at DESC);

CREATE TABLE IF NOT EXISTS destination_knowledge_facts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id TEXT NOT NULL REFERENCES destination_knowledge_nodes(id) ON DELETE CASCADE,
    research_run_id UUID REFERENCES itinerary_research_runs(id) ON DELETE SET NULL,
    topic VARCHAR(120) NOT NULL,
    fact_value TEXT NOT NULL,
    source_url TEXT,
    verification_status VARCHAR(24) NOT NULL DEFAULT 'community_reported'
        CHECK (verification_status IN ('verified', 'community_reported')),
    last_checked DATE,
    seasonal_validity TEXT,
    confidence_score NUMERIC(4, 3) NOT NULL DEFAULT 0
        CHECK (confidence_score BETWEEN 0 AND 1),
    unresolved_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_destination_knowledge_facts_node
    ON destination_knowledge_facts(node_id, created_at DESC);

ALTER TABLE yatras
    ADD COLUMN IF NOT EXISTS itinerary_overall_summary TEXT,
    ADD COLUMN IF NOT EXISTS itinerary_research_review JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS itinerary_context JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE itinerary_days
    ADD COLUMN IF NOT EXISTS anchor_events JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS research_review JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE itinerary_stops
    ADD COLUMN IF NOT EXISTS destination_node_id TEXT REFERENCES destination_knowledge_nodes(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS duration_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS activity_logistics JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS route_logistics JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS research_review JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS research_facts JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS is_fixed_commitment BOOLEAN NOT NULL DEFAULT FALSE;

INSERT INTO destination_knowledge_nodes
    (id, parent_id, level, name, classification, metadata)
VALUES
    ('braj-84-kos', NULL, 'pilgrimage_region', 'Braj 84 Kos', 'unknown', '{"seeded":true}'::jsonb),
    ('vrindavan-dham', 'braj-84-kos', 'destination', 'Vrindavan Dham', 'unknown', '{"seeded":true}'::jsonb),
    ('nidhivan', 'vrindavan-dham', 'complex_circuit', 'Nidhivan', 'unknown', '{"seeded":true}'::jsonb),
    ('rang-mahal', 'nidhivan', 'individual_place', 'Rang Mahal', 'unknown', '{"seeded":true}'::jsonb),
    ('lalita-kund', 'nidhivan', 'individual_place', 'Lalita Kund', 'unknown', '{"seeded":true}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO destination_knowledge_facts
    (node_id, topic, fact_value, verification_status, confidence_score, unresolved_questions)
SELECT seed.node_id, seed.topic, seed.fact_value, 'community_reported', 0, seed.unresolved_questions
FROM (VALUES
    ('braj-84-kos', 'identity', 'Braj 84 Kos',
     '["Verify region naming and boundaries with an authoritative source."]'::jsonb),
    ('vrindavan-dham', 'identity', 'Vrindavan Dham',
     '["Verify destination identity and region relationship with an authoritative source."]'::jsonb),
    ('nidhivan', 'classification', 'Nidhivan',
     '["Research place classification, constituent spots, access, current timings, and restrictions."]'::jsonb),
    ('rang-mahal', 'classification', 'Rang Mahal',
     '["Research classification, parent relationship, access, and current timings."]'::jsonb),
    ('lalita-kund', 'classification', 'Lalita Kund',
     '["Research classification, parent relationship, access, and current timings."]'::jsonb)
) AS seed(node_id, topic, fact_value, unresolved_questions)
WHERE NOT EXISTS (
    SELECT 1 FROM destination_knowledge_facts existing
    WHERE existing.node_id = seed.node_id AND existing.topic = seed.topic
);
