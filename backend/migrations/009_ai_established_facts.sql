ALTER TABLE destination_knowledge_facts
    DROP CONSTRAINT IF EXISTS destination_knowledge_facts_verification_status_check;

ALTER TABLE destination_knowledge_facts
    ADD CONSTRAINT destination_knowledge_facts_verification_status_check
    CHECK (verification_status IN ('verified', 'community_reported', 'ai_established'));
