-- ============================================================
-- DreamTrips Honeymoon — Supabase Database Schema
-- ============================================================
-- Run this in the Supabase SQL Editor to set up all tables,
-- indexes, RLS policies, and seed data.
-- ============================================================

-- =====================
-- 1. DESTINATIONS
-- =====================
CREATE TABLE IF NOT EXISTS destinations (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name            TEXT NOT NULL,
    country         TEXT NOT NULL,
    region          TEXT NOT NULL,           -- e.g. 'Caribbean', 'South-East Asia'
    description     TEXT,
    image_url       TEXT,
    climate         TEXT,                    -- e.g. 'Tropical', 'Mediterranean'
    best_months     TEXT[],                  -- e.g. {'June','July','August'}
    avg_price_pp    NUMERIC(10,2) DEFAULT 0, -- average price per person (GBP)
    rating          NUMERIC(3,2) DEFAULT 0,  -- aggregated star rating
    tags            TEXT[],                  -- e.g. {'beach','adventure','luxury'}
    is_featured     BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- =====================
-- 2. PACKAGES
-- =====================
CREATE TABLE IF NOT EXISTS packages (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    destination_id  UUID REFERENCES destinations(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    duration_nights INT NOT NULL DEFAULT 7,
    price_pp        NUMERIC(10,2) NOT NULL,  -- price per person (GBP)
    inclusions      TEXT[],                  -- e.g. {'flights','hotel','transfers'}
    image_url       TEXT,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- =====================
-- 3. USERS / PROFILES
-- =====================
-- Extends Supabase Auth — references auth.users(id)
CREATE TABLE IF NOT EXISTS profiles (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name       TEXT,
    email           TEXT,
    avatar_url      TEXT,
    preferences     JSONB DEFAULT '{}',     -- e.g. {"climate":"tropical","budget":"luxury"}
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- =====================
-- 4. BOOKINGS
-- =====================
CREATE TABLE IF NOT EXISTS bookings (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id         UUID REFERENCES profiles(id) ON DELETE SET NULL,
    package_id      UUID REFERENCES packages(id) ON DELETE SET NULL,
    guest_name      TEXT NOT NULL,
    guest_email     TEXT NOT NULL,
    travel_date     DATE NOT NULL,
    num_guests      INT DEFAULT 2,
    special_requests TEXT,
    total_price     NUMERIC(10,2) NOT NULL,
    status          TEXT DEFAULT 'pending'
                        CHECK (status IN ('pending','confirmed','cancelled','completed')),
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- =====================
-- 5. ITINERARIES
-- =====================
CREATE TABLE IF NOT EXISTS itineraries (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    booking_id      UUID REFERENCES bookings(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES profiles(id) ON DELETE SET NULL,
    title           TEXT NOT NULL DEFAULT 'My Honeymoon Itinerary',
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- =====================
-- 6. ITINERARY ITEMS
-- =====================
CREATE TABLE IF NOT EXISTS itinerary_items (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    itinerary_id    UUID REFERENCES itineraries(id) ON DELETE CASCADE,
    day_number      INT NOT NULL,
    title           TEXT NOT NULL,
    description     TEXT,
    time_slot       TEXT,                    -- e.g. 'Morning', '14:00'
    location        TEXT,
    category        TEXT DEFAULT 'activity'
                        CHECK (category IN ('activity','dining','transport','accommodation','relaxation')),
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- =====================
-- 7. REVIEWS
-- =====================
CREATE TABLE IF NOT EXISTS reviews (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    destination_id  UUID REFERENCES destinations(id) ON DELETE CASCADE,
    package_id      UUID REFERENCES packages(id) ON DELETE SET NULL,
    user_id         UUID REFERENCES profiles(id) ON DELETE SET NULL,
    reviewer_name   TEXT NOT NULL,
    rating          INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title           TEXT,
    body            TEXT,
    travel_date     DATE,
    is_verified     BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- =====================
-- 8. ENQUIRIES (Contact form)
-- =====================
CREATE TABLE IF NOT EXISTS enquiries (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name            TEXT NOT NULL,
    email           TEXT NOT NULL,
    phone           TEXT,
    destination_id  UUID REFERENCES destinations(id) ON DELETE SET NULL,
    message         TEXT NOT NULL,
    status          TEXT DEFAULT 'new'
                        CHECK (status IN ('new','in_progress','resolved')),
    created_at      TIMESTAMPTZ DEFAULT now()
);


-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_destinations_region   ON destinations(region);
CREATE INDEX idx_destinations_tags     ON destinations USING GIN(tags);
CREATE INDEX idx_packages_dest         ON packages(destination_id);
CREATE INDEX idx_bookings_user         ON bookings(user_id);
CREATE INDEX idx_bookings_status       ON bookings(status);
CREATE INDEX idx_reviews_destination   ON reviews(destination_id);
CREATE INDEX idx_reviews_rating        ON reviews(rating);
CREATE INDEX idx_itinerary_items_itin  ON itinerary_items(itinerary_id);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Destinations & Packages — public read
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read destinations" ON destinations FOR SELECT USING (true);

ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read packages" ON packages FOR SELECT USING (true);

-- Profiles — users can read/update own profile
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Bookings — users manage own bookings
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own bookings"  ON bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create bookings"    ON bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own bookings" ON bookings FOR UPDATE USING (auth.uid() = user_id);

-- Itineraries — users manage own
ALTER TABLE itineraries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own itineraries"  ON itineraries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create itineraries"    ON itineraries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own itineraries" ON itineraries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own itineraries" ON itineraries FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE itinerary_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own itinerary items" ON itinerary_items
    FOR ALL USING (
        itinerary_id IN (SELECT id FROM itineraries WHERE user_id = auth.uid())
    );

-- Reviews — public read, authenticated create
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Auth users create reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own reviews" ON reviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own reviews" ON reviews FOR DELETE USING (auth.uid() = user_id);

-- Enquiries — anyone can insert, only staff read
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit enquiry" ON enquiries FOR INSERT WITH CHECK (true);


-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-update destination rating when reviews change
CREATE OR REPLACE FUNCTION update_destination_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE destinations
    SET rating = (
        SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0)
        FROM reviews
        WHERE destination_id = COALESCE(NEW.destination_id, OLD.destination_id)
    ),
    updated_at = now()
    WHERE id = COALESCE(NEW.destination_id, OLD.destination_id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_dest_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION update_destination_rating();

-- Auto-set updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_destinations_updated AT BEFORE UPDATE ON destinations
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_packages_updated_at BEFORE UPDATE ON packages
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_bookings_updated_at BEFORE UPDATE ON bookings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- ============================================================
-- SEED DATA
-- ============================================================

INSERT INTO destinations (name, country, region, description, image_url, climate, best_months, avg_price_pp, tags, is_featured) VALUES
('Bora Bora', 'French Polynesia', 'Pacific Islands',
 'Crystal-clear turquoise lagoons surrounded by lush tropical peaks. The ultimate overwater-bungalow honeymoon escape.',
 'https://images.unsplash.com/photo-1589197331516-4d84b72ebde3?w=800', 'Tropical',
 ARRAY['May','June','July','August','September','October'],
 4500.00, ARRAY['beach','luxury','romantic','island'], TRUE),

('Santorini', 'Greece', 'Mediterranean',
 'Iconic white-washed villages perched on volcanic cliffs with breathtaking sunset views over the Aegean Sea.',
 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', 'Mediterranean',
 ARRAY['April','May','June','September','October'],
 2800.00, ARRAY['beach','culture','romantic','scenic'], TRUE),

('Maldives', 'Maldives', 'Indian Ocean',
 'Private island paradise with pristine white sand beaches and vibrant coral reefs just steps from your villa.',
 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800', 'Tropical',
 ARRAY['November','December','January','February','March','April'],
 5200.00, ARRAY['beach','luxury','diving','island'], TRUE),

('Amalfi Coast', 'Italy', 'Mediterranean',
 'Dramatic coastline dotted with pastel-coloured villages, world-class cuisine, and the romance of la dolce vita.',
 'https://images.unsplash.com/photo-1534008897995-27a23e859048?w=800', 'Mediterranean',
 ARRAY['May','June','July','September'],
 3100.00, ARRAY['culture','scenic','food','romantic'], TRUE),

('Bali', 'Indonesia', 'South-East Asia',
 'Enchanting island blending ancient temples, emerald rice terraces, and luxurious cliff-top resorts.',
 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', 'Tropical',
 ARRAY['April','May','June','July','August','September'],
 2200.00, ARRAY['culture','beach','adventure','spa'], FALSE),

('Seychelles', 'Seychelles', 'Indian Ocean',
 'Pristine archipelago with giant granite boulders, powder-white beaches, and lush tropical forests.',
 'https://images.unsplash.com/photo-1589979481223-deb893043163?w=800', 'Tropical',
 ARRAY['April','May','October','November'],
 4800.00, ARRAY['beach','luxury','nature','island'], FALSE),

('Kyoto', 'Japan', 'East Asia',
 'Ancient capital where serene bamboo groves, golden temples, and exquisite kaiseki dining create timeless romance.',
 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800', 'Temperate',
 ARRAY['March','April','October','November'],
 3400.00, ARRAY['culture','scenic','food','temples'], FALSE),

('Maui', 'United States', 'Pacific Islands',
 'Volcanic landscapes meet golden beaches — from the sunrise at Haleakalā to the winding Road to Hana.',
 'https://images.unsplash.com/photo-1542259009477-d625272157b7?w=800', 'Tropical',
 ARRAY['April','May','September','October','November'],
 3800.00, ARRAY['beach','adventure','nature','scenic'], FALSE);


-- Packages
INSERT INTO packages (destination_id, title, description, duration_nights, price_pp, inclusions, image_url) VALUES

((SELECT id FROM destinations WHERE name='Bora Bora'),
 'Overwater Bliss', 'Stay in an iconic overwater bungalow with glass floors, private deck, and direct lagoon access.',
 10, 5200.00, ARRAY['return flights','overwater bungalow','breakfast daily','sunset cruise','couples spa'], NULL),

((SELECT id FROM destinations WHERE name='Bora Bora'),
 'Lagoon Explorer', 'Combine relaxation with adventure — snorkelling, jet-skiing, and a private motu picnic.',
 7, 4100.00, ARRAY['return flights','beachfront villa','half-board','water sports package','airport transfers'], NULL),

((SELECT id FROM destinations WHERE name='Santorini'),
 'Aegean Romance', 'A week of wine-tasting, caldera sunsets, and fine dining in Oia.',
 7, 2900.00, ARRAY['return flights','cave hotel','breakfast daily','wine tour','sunset catamaran cruise'], NULL),

((SELECT id FROM destinations WHERE name='Santorini'),
 'Island Hopper', 'Explore Santorini, Mykonos, and Crete in one unforgettable trip.',
 12, 4200.00, ARRAY['return flights','boutique hotels','ferry transfers','guided tours','half-board'], NULL),

((SELECT id FROM destinations WHERE name='Maldives'),
 'Private Island Escape', 'Your own slice of paradise with a private pool villa and personal butler.',
 8, 6500.00, ARRAY['seaplane transfers','pool villa','all-inclusive','diving excursion','couples spa'], NULL),

((SELECT id FROM destinations WHERE name='Amalfi Coast'),
 'La Dolce Vita', 'Drive the legendary coast, savour Michelin-star dinners, and soak in Mediterranean charm.',
 9, 3500.00, ARRAY['return flights','boutique hotel','convertible car hire','cooking class','Capri day trip'], NULL),

((SELECT id FROM destinations WHERE name='Bali'),
 'Sacred & Serene', 'Ubud rice terraces, Uluwatu temples, and world-class spa retreats.',
 10, 2400.00, ARRAY['return flights','luxury resort','breakfast daily','temple tours','spa package'], NULL),

((SELECT id FROM destinations WHERE name='Kyoto'),
 'Timeless Japan', 'Cherry blossoms, tea ceremonies, and ryokan stays in ancient Kyoto.',
 9, 3800.00, ARRAY['return flights','ryokan stay','rail pass','tea ceremony','kaiseki dinner'], NULL);


-- Sample reviews
INSERT INTO reviews (destination_id, reviewer_name, rating, title, body, travel_date, is_verified) VALUES
((SELECT id FROM destinations WHERE name='Bora Bora'),
 'Sophie & James', 5, 'Absolutely magical', 'The overwater bungalow exceeded every expectation. Waking up to that turquoise lagoon each morning was a dream come true.', '2025-03-15', TRUE),
((SELECT id FROM destinations WHERE name='Bora Bora'),
 'Emma & Liam', 4, 'Paradise found', 'Stunning scenery and incredible food. The only downside was how quickly it went by!', '2025-01-20', TRUE),
((SELECT id FROM destinations WHERE name='Santorini'),
 'Olivia & Noah', 5, 'Sunset perfection', 'Watching the sun dip below the caldera from our private terrace was the most romantic moment of our lives.', '2024-09-10', TRUE),
((SELECT id FROM destinations WHERE name='Maldives'),
 'Ava & William', 5, 'Worth every penny', 'The private island experience is unmatched. Crystal clear water, incredible snorkelling, and total seclusion.', '2025-02-14', TRUE),
((SELECT id FROM destinations WHERE name='Amalfi Coast'),
 'Mia & Oliver', 4, 'Stunning coastline', 'The drive along the coast was breathtaking. Positano stole our hearts. Amazing food everywhere.', '2024-07-22', TRUE),
((SELECT id FROM destinations WHERE name='Bali'),
 'Charlotte & Harry', 5, 'Spiritual and beautiful', 'Bali offered the perfect mix of culture, relaxation, and adventure. The rice terraces were incredible.', '2025-04-01', TRUE);
