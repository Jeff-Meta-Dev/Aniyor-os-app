CREATE TABLE IF NOT EXISTS yatra_member_prebookings (
    yatra_id UUID NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    transport_mode VARCHAR(40),
    transport_provider VARCHAR(120),
    transport_reference VARCHAR(120),
    transport_from VARCHAR(200),
    transport_to VARCHAR(200),
    transport_departure_date DATE,
    transport_arrival_date DATE,
    accommodation_property VARCHAR(200),
    accommodation_reference VARCHAR(120),
    accommodation_address VARCHAR(255),
    accommodation_check_in DATE,
    accommodation_check_out DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (yatra_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_yatra_member_prebookings_user
    ON yatra_member_prebookings(user_id);
