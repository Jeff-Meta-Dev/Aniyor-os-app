-- ============================================================================
-- YATRA OS DATABASE SCHEMA (NeonDB / PostgreSQL)
-- Complete lifecycle: Onboarding, Draft Yatra, 16-Step Policies,
-- Itineraries, Tasks & Logistics, Room Allocations, and Ledger
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. ENUMS & DOMAIN TYPES
-- ----------------------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'yatri', 'yatri-leader', 'vendor');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE yatra_status AS ENUM ('draft', 'planning', 'published', 'live', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

ALTER TYPE yatra_status ADD VALUE IF NOT EXISTS 'draft' BEFORE 'planning';
ALTER TYPE yatra_status ADD VALUE IF NOT EXISTS 'published' AFTER 'planning';

DO $$ BEGIN
    CREATE TYPE member_role AS ENUM ('leader', 'co-leader', 'member');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE stop_category AS ENUM ('Travel', 'Rest', 'Darshan', 'Food', 'Stay', 'Activity');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
ALTER TYPE stop_category ADD VALUE IF NOT EXISTS 'Activity';

DO $$ BEGIN
    CREATE TYPE logistics_status AS ENUM ('to_be_booked', 'not_booked', 'booked', 'confirmed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE transport_mode AS ENUM ('minibus', 'car_taxi', 'auto_rickshaw', 'bus', 'train', 'flight', 'walk');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE lodging_category AS ENUM ('ashram', 'hotel', 'homestay', 'dormitory');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE room_tier AS ENUM ('deluxe_ac', 'standard_ac', 'dormitory_hall', 'non_ac_basic');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_mode AS ENUM ('upi', 'cash_ashram', 'imps_neft', 'card_pos', 'gateway_link');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ----------------------------------------------------------------------------
-- 2. USERS / YATRIS TABLE (Onboarding & Auth)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(120),
    age INT CHECK (age >= 0 AND age <= 120),
    role user_role DEFAULT 'yatri',
    
    -- Location: {"city": "Ranchi", "state": "Jharkhand"}
    location JSONB DEFAULT '{}'::jsonb,
    
    -- Travel Preferences: ["Temples & Darshan", "Parikrama", "Trekking & Hills"]
    travel_preference JSONB DEFAULT '[]'::jsonb,
    
    is_phone_verified BOOLEAN DEFAULT FALSE,
    is_onboarded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 3. YATRAS TABLE (Draft, Metadata, Experiences & Itinerary Preferences)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS yatras (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    leader_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    cover_image TEXT,
    
    -- Step 1: Quick Setup
    destination VARCHAR(255) NOT NULL,
    duration_days INT NOT NULL CHECK (duration_days > 0),
    selected_month VARCHAR(32),               -- e.g. "Nov '26"
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    max_people INT NOT NULL CHECK (max_people > 0),
    current_people_count INT DEFAULT 1,
    audience VARCHAR(64) DEFAULT 'Youth',     -- Children, Youth, Congregation, Senior, etc.
    
    -- Step 2: Access Type
    registration_access VARCHAR(64) DEFAULT 'Open Registration', -- Open Registration, Invite Only, Approval Required
    
    -- Step 3: Selected Services Provided by Organizer
    -- e.g. ["local_transport", "travel", "stay", "prasadam", "yatra_kit"]
    services JSONB DEFAULT '[]'::jsonb,
    
    -- Step 4: Payment Configuration
    -- e.g. {"upiId": "...", "accountNumber": "...", "paymentUrl": "..."}
    payment_config JSONB DEFAULT '{}'::jsonb,
    
    -- Itinerary preferences and selected experiences
    -- e.g. selected_experiences: ["Banke Bihari", "Prem Mandir", "Govardhan Parikrama"]
    selected_experiences JSONB DEFAULT '[]'::jsonb,
    itinerary_pace VARCHAR(32) DEFAULT 'Balanced pace', -- e.g. "Relaxed", "Balanced pace", "Intensive"
    recommendation_source VARCHAR(120),                -- e.g. "ISKCON Juhu", "Braj Foundation"
    is_ai_generated BOOLEAN DEFAULT FALSE,
    
    -- Shareable invite code for join links
    invite_code VARCHAR(32) UNIQUE NOT NULL,
    status yatra_status DEFAULT 'draft',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_dates CHECK (end_date >= start_date)
);

-- Migration safety updates for yatras
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS cover_image TEXT;
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS destination VARCHAR(255);
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS selected_month VARCHAR(32);
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS audience VARCHAR(64) DEFAULT 'Youth';
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS registration_access VARCHAR(64) DEFAULT 'Open Registration';
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS services JSONB DEFAULT '[]'::jsonb;
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS payment_config JSONB DEFAULT '{}'::jsonb;
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS selected_experiences JSONB DEFAULT '[]'::jsonb;
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS itinerary_pace VARCHAR(32) DEFAULT 'Balanced pace';
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS recommendation_source VARCHAR(120);
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS is_ai_generated BOOLEAN DEFAULT FALSE;
ALTER TABLE yatras ADD COLUMN IF NOT EXISTS itinerary_overall_summary TEXT;

-- ----------------------------------------------------------------------------
-- 4. YATRA MEMBERS TABLE (Participants & Roles)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS yatra_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    yatra_id UUID NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role member_role DEFAULT 'member',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(yatra_id, user_id)
);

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

-- ----------------------------------------------------------------------------
-- 5. YATRA POLICIES TABLE (16-Step Policy Builder Document)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS yatra_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    yatra_id UUID UNIQUE NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    
    -- 1/16 General Configuration & Package Inclusions
    effective_date DATE DEFAULT CURRENT_DATE,
    inclusions JSONB DEFAULT '{
        "accommodation": true,
        "mainTravel": false,
        "localTransport": true,
        "yatraKit": true,
        "activities": true,
        "food": true
    }'::jsonb,
    
    -- 2/16 Eligibility Policy
    eligibility_type VARCHAR(32) DEFAULT 'age', -- open, members, age
    min_age INT DEFAULT 12,
    max_age INT DEFAULT 65,
    
    -- 3/16 Registration Policy
    reg_start_date DATE,
    reg_end_date DATE,
    reg_type VARCHAR(32) DEFAULT 'online',      -- online, offline
    reg_rules JSONB DEFAULT '{
        "enableWaitingList": true,
        "allowLateRegistration": false,
        "allowRegistrationTransfer": true
    }'::jsonb,
    
    -- 4/16 Fees & Payments
    yatra_fee NUMERIC(10, 2) DEFAULT 18000.00,
    accepted_payment_options JSONB DEFAULT '["UPI", "Bank Transfer", "Credit / Debit Card"]'::jsonb,
    initial_payment_deadline DATE,
    full_payment_deadline DATE,
    
    -- 5/16 Accommodation Policy
    accommodation_type VARCHAR(64) DEFAULT 'hotel', -- hotel, ashram, dorm
    room_sharing VARCHAR(64) DEFAULT 'Twin Sharing',
    
    -- 6/16 Cancellation & Refund Policy
    refund_model VARCHAR(32) DEFAULT 'strict',       -- strict, partial, full
    refund_deadlines JSONB DEFAULT '[]'::jsonb,
    deduct_gateway_charges BOOLEAN DEFAULT TRUE,
    exceptional_approval_required BOOLEAN DEFAULT TRUE,
    refund_processing_days INT DEFAULT 15,
    
    -- 7/16 Substitution Policy
    allow_substitution BOOLEAN DEFAULT TRUE,
    substitution_deadline_days INT DEFAULT 7,
    substitution_conditions JSONB DEFAULT '{
        "immediateFamilyOnly": true,
        "priorApprovalRequired": true,
        "noAdditionalFee": false,
        "eligibilityVerification": true
    }'::jsonb,
    
    -- 8/16 Travel & Transportation Policy
    main_travel_self_arranged BOOLEAN DEFAULT TRUE,
    reporting_deadline TIMESTAMP WITH TIME ZONE,
    local_transport_rules JSONB DEFAULT '{
        "pickupDrop": true,
        "scheduledMovements": true,
        "missedTransportSelfArranged": true
    }'::jsonb,
    
    -- 9/16 Meals & Prasadam
    meal_plan VARCHAR(32) DEFAULT 'all', -- all, half, self
    dietary_preferences JSONB DEFAULT '{
        "vegetarian": true,
        "jainFood": false,
        "noOnionGarlic": false,
        "chargeOutsidePlan": false
    }'::jsonb,
    
    -- 10/16 Conduct & Spiritual Guidelines
    conduct_guidelines JSONB DEFAULT '{
        "vaishnavaEtiquette": true,
        "avoidNonVeg": true,
        "noIntoxication": true,
        "maintainCleanliness": true,
        "respectTempleTraditions": true
    }'::jsonb,
    disciplinary_actions JSONB DEFAULT '{
        "warning": true,
        "restrictionFromActivities": true,
        "removalFromYatra": true
    }'::jsonb,
    
    -- 11/16 Children, Health & Safety
    minor_guardian_consent BOOLEAN DEFAULT TRUE,
    require_medical_assistance BOOLEAN DEFAULT FALSE,
    health_requirements JSONB DEFAULT '{
        "fitnessDeclaration": true,
        "carryMedicines": true,
        "emergencyContacts": true,
        "insuranceRequired": true
    }'::jsonb,
    
    -- 12/16 Force Majeure
    covered_force_majeure_events JSONB DEFAULT '["Natural disasters", "Political unrest", "Weather conditions", "Government regulations"]'::jsonb,
    official_comm_channels JSONB DEFAULT '["Yatra app", "Email", "WhatsApp"]'::jsonb,
    
    -- 13/16 Privacy & Media
    allow_promotional_media BOOLEAN DEFAULT TRUE,
    separate_promo_consent BOOLEAN DEFAULT TRUE,
    no_photography_in_sanctum BOOLEAN DEFAULT TRUE,
    share_contact_with_group BOOLEAN DEFAULT FALSE,
    keep_participant_data_confidential BOOLEAN DEFAULT TRUE,
    
    -- 14/16 Liability & Complaints
    organizer_contact_phone VARCHAR(20) DEFAULT '+91 98765 43210',
    organizer_contact_email VARCHAR(120) DEFAULT 'support@yatray.org',
    
    -- 15/16 Custom / Miscellaneous Clauses
    custom_clauses JSONB DEFAULT '[
        {"id": "1", "label": "Photography usage rights", "enabled": true},
        {"id": "2", "label": "Volunteer participation", "enabled": false},
        {"id": "3", "label": "COVID-19 guidelines", "enabled": true}
    ]'::jsonb,
    
    -- 16/16 Versioning & Status
    version VARCHAR(16) DEFAULT '1.0',
    is_published BOOLEAN DEFAULT FALSE,
    form_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 6. ITINERARY DAYS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS itinerary_days (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    yatra_id UUID NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    day_number INT NOT NULL,                  -- 1, 2, 3, 4...
    calendar_date DATE,                      -- Specific calendar date (e.g. 2026-11-08)
    title VARCHAR(200) NOT NULL,             -- e.g. "Day 1 — Arrival & Mathura"
    subtitle VARCHAR(255),                   -- e.g. "Arrival & Krishna Janmabhoomi"
    distance_label VARCHAR(100),             -- e.g. "180 km from Delhi"
    day_summary TEXT,                        -- Detailed editor summary note
    pace_tag VARCHAR(32) DEFAULT 'Balanced pace',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(yatra_id, day_number)
);

ALTER TABLE itinerary_days ADD COLUMN IF NOT EXISTS calendar_date DATE;
ALTER TABLE itinerary_days ADD COLUMN IF NOT EXISTS day_summary TEXT;
ALTER TABLE itinerary_days ADD COLUMN IF NOT EXISTS pace_tag VARCHAR(32) DEFAULT 'Balanced pace';

-- ----------------------------------------------------------------------------
-- 7. ITINERARY STOPS / TIMELINE TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS itinerary_stops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    day_id UUID NOT NULL REFERENCES itinerary_days(id) ON DELETE CASCADE,
    stop_order INT NOT NULL,                 -- Order within the day (1, 2, 3...)
    scheduled_time VARCHAR(32) NOT NULL,     -- Time or label such as "Flexible (Nearby)"
    end_time VARCHAR(10),                    -- e.g. "10:30 AM"
    title VARCHAR(200) NOT NULL,             -- e.g. "Govardhan Parikrama & Darshan"
    category stop_category NOT NULL,         -- Travel, Rest, Darshan, Food, Stay
    icon VARCHAR(16) DEFAULT '🛕',           -- Emoji or icon indicator
    duration_label VARCHAR(32),              -- e.g. "4h", "1.5h", "Night"
    image_url TEXT,                          -- Stop/Temple thumbnail or cover photo
    image_attribution TEXT,
    place_public_url TEXT,
    notes TEXT,                              -- Notes / descriptions
    
    -- Sub-details & Logistics tags (e.g. "Mini bus transfer (14 km)", "Rooms pre-assigned")
    transit_info_tag VARCHAR(120),
    is_recommended BOOLEAN DEFAULT FALSE,
    is_darshan_open BOOLEAN DEFAULT TRUE,
    
    -- Sacred Location & Map Data
    location_name VARCHAR(255),              -- e.g. "Govardhan Hill, Mathura District, UP"
    location_geo JSONB DEFAULT '{}'::jsonb,  -- {"lat": 27.4924, "lng": 77.4624}
    circuit_label VARCHAR(100),              -- e.g. "21 km Circumambulation Circuit"
    
    -- Pilgrim Guidelines
    guidelines_text TEXT,                    -- Dress code, japa, aarti timings
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS end_time VARCHAR(10);
ALTER TABLE itinerary_stops ALTER COLUMN scheduled_time TYPE VARCHAR(32);
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS image_attribution TEXT;
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS place_public_url TEXT;
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS transit_info_tag VARCHAR(120);
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS is_recommended BOOLEAN DEFAULT FALSE;
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS is_darshan_open BOOLEAN DEFAULT TRUE;
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS location_name VARCHAR(255);
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS location_geo JSONB DEFAULT '{}'::jsonb;
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS circuit_label VARCHAR(100);
ALTER TABLE itinerary_stops ADD COLUMN IF NOT EXISTS guidelines_text TEXT;

-- ----------------------------------------------------------------------------
-- 8. TASKS & DAY LOGISTICS (Execution Tasks per Day)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS day_logistics_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    day_id UUID NOT NULL REFERENCES itinerary_days(id) ON DELETE CASCADE,
    task_title VARCHAR(200) NOT NULL,        -- e.g. "Transport Booking"
    task_subtitle VARCHAR(255),              -- e.g. "Mini bus · Mathura Stn to Vrindavan Hotel"
    status logistics_status DEFAULT 'not_booked',
    required_seats VARCHAR(32) DEFAULT '12–15',
    coordinator_name VARCHAR(120) DEFAULT 'Transport Lead',
    estimated_cost NUMERIC(10, 2) DEFAULT 4000.00,
    actual_cost NUMERIC(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 9. PREBOOKED TRANSPORT ARRANGEMENTS (Vehicle, Route & Driver Dispatcher)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prebooked_transport (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    yatra_id UUID NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    day_id UUID REFERENCES itinerary_days(id) ON DELETE SET NULL,
    
    title VARCHAR(200) NOT NULL,             -- e.g. "Mathura to Vrindavan Transit"
    subtitle VARCHAR(255),                   -- e.g. "Station arrival & transit to hotel · 14 km"
    mode transport_mode DEFAULT 'minibus',
    
    -- Vehicle Specs
    vehicle_model VARCHAR(120) DEFAULT 'Force Traveller Mini Bus',
    vehicle_variant VARCHAR(120) DEFAULT '20+1 Luxury AC',
    travels_agency VARCHAR(120) DEFAULT 'Shreeji Travels',
    status logistics_status DEFAULT 'confirmed',
    
    -- Schedule
    departure_time VARCHAR(10) DEFAULT '08:00 AM',
    arrival_time VARCHAR(10) DEFAULT '08:45 AM',
    duration_label VARCHAR(32) DEFAULT '45 mins',
    
    -- Route & Stoppages
    route_name VARCHAR(200) DEFAULT 'MTJ -> Raman Reti (14 km)',
    pickup_point VARCHAR(255) DEFAULT 'Mathura Junction (MTJ), Gate 2 Car Porch',
    dropoff_point VARCHAR(255) DEFAULT 'Shrijan Heritage Ashram, Raman Reti Road',
    stoppages JSONB DEFAULT '[]'::jsonb,     -- Additional intermediate points
    
    -- Fleet Capacity & Luggage
    group_size INT DEFAULT 12,
    luggage_space_bags INT DEFAULT 14,
    
    -- Fare & Auto-Split
    estimated_fare NUMERIC(10, 2) DEFAULT 2500.00,
    fare_auto_split_per_yatri NUMERIC(10, 2) DEFAULT 208.00,
    fare_status VARCHAR(32) DEFAULT 'TO BE BOOKED',
    
    -- Driver & Dispatcher Details
    driver_name VARCHAR(120) DEFAULT 'Govind Sharma',
    driver_agency VARCHAR(120) DEFAULT 'Braj Darshan Travels',
    driver_phone VARCHAR(20) DEFAULT '+91 98765 43210',
    driver_instructions TEXT DEFAULT 'Pickup sharp at 8:00 AM from Mathura Junction Exit Gate 2. AC mini bus with boot space.',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 10. PREBOOKED ACCOMMODATIONS & ROOM INVENTORY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prebooked_accommodations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    yatra_id UUID NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    property_name VARCHAR(200) NOT NULL,      -- e.g. "Shrijan Heritage Ashram"
    location_address VARCHAR(255) DEFAULT 'Raman Reti, Vrindavan',
    lodging_type lodging_category DEFAULT 'ashram',
    status logistics_status DEFAULT 'confirmed',
    photos JSONB DEFAULT '[]'::jsonb,
    
    -- Stay Schedule
    check_in_date DATE,
    check_in_time VARCHAR(10) DEFAULT '10:00 AM',
    check_out_date DATE,
    check_out_time VARCHAR(10) DEFAULT '11:00 AM',
    nights_count INT DEFAULT 3,
    curfew_rules VARCHAR(120) DEFAULT 'Ashram gates close at 10:00 PM nightly',
    
    -- Amenities Included
    -- e.g. ["AC-Cooling", "Hot Water Geyser", "Elevator Lift", "Sattvic Food"]
    amenities JSONB DEFAULT '["AC-Cooling", "Hot Water Geyser", "Elevator Lift", "Sattvic Food"]'::jsonb,
    
    -- Caretaker / Manager Info
    caretaker_name VARCHAR(120) DEFAULT 'Radheshyam Das',
    caretaker_role VARCHAR(120) DEFAULT 'Ashram Caretaker & Manager',
    caretaker_phone VARCHAR(20) DEFAULT '+91 98765 43210',
    special_requests TEXT DEFAULT 'Provide ground floor rooms for 4 elderly yatris with hot water. Arrange sattvic milk & herbal tea at 6:00 AM.',
    
    -- Tariff & Ledger Totals
    total_tariff NUMERIC(10, 2) DEFAULT 18000.00,
    advance_paid NUMERIC(10, 2) DEFAULT 5000.00,
    balance_due NUMERIC(10, 2) DEFAULT 13000.00,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Room Inventory & Guest Allocations
CREATE TABLE IF NOT EXISTS room_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    accommodation_id UUID NOT NULL REFERENCES prebooked_accommodations(id) ON DELETE CASCADE,
    room_number VARCHAR(64) NOT NULL,        -- e.g. "101", "Ground Floor 104"
    floor_wing VARCHAR(64) DEFAULT 'Ground Floor', -- e.g. "Ground Floor", "1st Floor", "Annexe Wing"
    tier room_tier DEFAULT 'deluxe_ac',      -- deluxe_ac, standard_ac, dormitory_hall, non_ac_basic
    capacity_beds INT DEFAULT 4,
    bedding_format VARCHAR(64) DEFAULT '2 Double Beds',
    
    -- Allocation assignment
    is_assigned BOOLEAN DEFAULT FALSE,
    assigned_group_name VARCHAR(120),        -- e.g. "Family Sharma", "Family Gupta", "Senior Pilgrims"
    assigned_guests_count INT DEFAULT 0,
    special_notes VARCHAR(255),              -- e.g. "Ground Floor requested, Attached Bath"
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 11. PAYMENT RECORDS & RECEIPTS (Installments / Advances)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payment_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    accommodation_id UUID REFERENCES prebooked_accommodations(id) ON DELETE CASCADE,
    transport_id UUID REFERENCES prebooked_transport(id) ON DELETE CASCADE,
    yatra_id UUID NOT NULL REFERENCES yatras(id) ON DELETE CASCADE,
    
    amount NUMERIC(10, 2) NOT NULL,
    payment_mode payment_mode DEFAULT 'upi',
    reference_id VARCHAR(120) NOT NULL,      -- e.g. "UPI-8294729103"
    payment_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    paid_by_note VARCHAR(255),               -- e.g. "Paid by Yatra Leader · Family Sharma Room"
    receipt_attachment_url TEXT,             -- PDF or screenshot URL
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 12. PERFORMANCE INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_yatras_leader ON yatras(leader_id);
CREATE INDEX IF NOT EXISTS idx_yatras_invite_code ON yatras(invite_code);
CREATE INDEX IF NOT EXISTS idx_yatra_members_yatra ON yatra_members(yatra_id);
CREATE INDEX IF NOT EXISTS idx_yatra_members_user ON yatra_members(user_id);
CREATE INDEX IF NOT EXISTS idx_yatra_policies_yatra ON yatra_policies(yatra_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_days_yatra ON itinerary_days(yatra_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_stops_day ON itinerary_stops(day_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_stops_order ON itinerary_stops(day_id, stop_order);
CREATE INDEX IF NOT EXISTS idx_day_logistics_day ON day_logistics_tasks(day_id);
CREATE INDEX IF NOT EXISTS idx_prebooked_transport_yatra ON prebooked_transport(yatra_id);
CREATE INDEX IF NOT EXISTS idx_prebooked_accommodations_yatra ON prebooked_accommodations(yatra_id);
CREATE INDEX IF NOT EXISTS idx_room_allocations_acc ON room_allocations(accommodation_id);
CREATE INDEX IF NOT EXISTS idx_payment_records_acc ON payment_records(accommodation_id);
CREATE INDEX IF NOT EXISTS idx_payment_records_yatra ON payment_records(yatra_id);