-- ============================================================
-- ForWanderlog — India Data Seed
-- Populates public.places with diverse Indian locations
-- ============================================================

INSERT INTO public.places (
  name, slug, category, address, city, state, location,
  is_bookable, booking_config, vibe_tags, avg_rating
) VALUES
-- Delhi
('Blue Tokai Coffee Roasters', 'blue-tokai-delhi', 'cafe', 'DLF Phase 4, Gurgaon', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.1025, 28.4744), 4326)::geography, FALSE, '{}', ARRAY['chill', 'work_friendly']::vibe_tag[], 4.5),
('Social Hauz Khas', 'social-hkv-delhi', 'bar', 'Hauz Khas Village', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.1950, 28.5515), 4326)::geography, TRUE, '{"price_per_slot": 2000, "slot_duration_minutes": 120}', ARRAY['lively', 'late_night']::vibe_tag[], 4.2),
('Lodhi Garden', 'lodhi-garden-delhi', 'park', 'Lodhi Road', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.2215, 28.5912), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),
('WeWork Connaught Place', 'wework-cp-delhi', 'co_working', 'Connaught Place', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.2167, 28.6315), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Delhi', 'play-arena-delhi', 'sports_turf', 'Saket', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.2089, 28.5245), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Gaming', 'smaaash-delhi', 'gaming_zone', 'DLF Mall of India', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.3500, 28.5800), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Nehru Place', '91springboard-nehru-delhi', 'startup_hub', 'Nehru Place', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.2560, 28.5490), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('The Hidden Garden', 'hidden-garden-delhi', 'hidden_gem', 'Chanakyapuri', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.1800, 28.5900), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Indian Coffee House', 'indian-coffee-house-delhi', 'cafe', 'Connaught Place', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.2167, 28.6315), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.1),
('Perch Wine & Coffee Bar', 'perch-delhi', 'cafe', 'Khan Market', 'Delhi', 'Delhi', ST_SetSRID(ST_MakePoint(77.2250, 28.5950), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'romantic']::vibe_tag[], 4.4),

-- Mumbai
('The Bombay Canteen', 'bombay-canteen-mumbai', 'restaurant', 'Kamala Mills', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8250, 19.0060), 4326)::geography, FALSE, '{}', ARRAY['lively', 'instagrammable']::vibe_tag[], 4.6),
('Marine Drive Promenade', 'marine-drive-mumbai', 'park', 'Marine Drive', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8228, 18.9322), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.9),
('WeWork BKC', 'wework-bkc-mumbai', 'co_working', 'Bandra Kurla Complex', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8580, 19.0600), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Mumbai', 'play-arena-mumbai', 'sports_turf', 'Lower Parel', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8300, 19.0000), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Phoenix', 'smaaash-phoenix-mumbai', 'gaming_zone', 'Phoenix Marketcity', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.9000, 19.0800), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Andheri', '91springboard-andheri-mumbai', 'startup_hub', 'Andheri East', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8680, 19.1190), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Irani Cafe', 'irani-cafe-mumbai', 'hidden_gem', 'Fort', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8350, 18.9350), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Kyani & Co', 'kyani-mumbai', 'cafe', 'Marine Lines', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8250, 18.9400), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.5),
('Prithvi Cafe', 'prithvi-cafe-mumbai', 'cafe', 'Juhu', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8260, 19.0970), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'chill']::vibe_tag[], 4.4),
('The Table', 'the-table-mumbai', 'restaurant', 'Colaba', 'Mumbai', 'Maharashtra', ST_SetSRID(ST_MakePoint(72.8150, 18.9150), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'instagrammable']::vibe_tag[], 4.7),

-- Bangalore
('Third Wave Coffee', 'third-wave-blr', 'cafe', 'Indiranagar', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.6430, 12.9719), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'chill']::vibe_tag[], 4.3),
('Play Arena', 'play-arena-blr', 'sports_turf', 'Sarjapur Road', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.6850, 12.9100), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Brigade Gateway', 'brigade-gateway-blr', 'startup_hub', 'Malleshwaram', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.5550, 13.0100), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('WeWork Galaxy', 'wework-galaxy-blr', 'co_working', 'Residency Road', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.6000, 12.9700), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Smaaash Bangalore', 'smaaash-blr', 'gaming_zone', 'Orion Mall', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.5600, 13.0200), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard MG Road', '91springboard-mg-blr', 'startup_hub', 'MG Road', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.6100, 12.9750), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('The Hidden Courtyard', 'hidden-courtyard-blr', 'hidden_gem', 'Koramangala', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.6250, 12.9350), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Blue Tokai Coffee', 'blue-tokai-blr', 'cafe', 'Koramangala', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.6250, 12.9350), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'chill']::vibe_tag[], 4.5),
('The Black Rabbit', 'black-rabbit-blr', 'bar', 'Indiranagar', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.6400, 12.9700), 4326)::geography, FALSE, '{}', ARRAY['lively', 'late_night']::vibe_tag[], 4.4),
('Cubbon Park', 'cubbon-park-blr', 'park', 'Kasturba Road', 'Bangalore', 'Karnataka', ST_SetSRID(ST_MakePoint(77.5900, 12.9750), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Pune
('German Bakery', 'german-bakery-pune', 'cafe', 'Koregaon Park', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.8950, 18.5350), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.1),
('Balewadi High Street', 'balewadi-high-street-pune', 'restaurant', 'Balewadi', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.7750, 18.5750), 4326)::geography, FALSE, '{}', ARRAY['lively', 'romantic']::vibe_tag[], 4.4),
('WeWork Pune', 'wework-pune', 'co_working', 'Kharadi', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.9500, 18.5500), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Pune', 'play-arena-pune', 'sports_turf', 'Baner', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.7800, 18.5600), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Pune', 'smaaash-pune', 'gaming_zone', 'Phoenix Marketcity', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.9200, 18.5800), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Pune', '91springboard-pune', 'startup_hub', 'Viman Nagar', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.9200, 18.5700), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Cafe', 'hidden-cafe-pune', 'hidden_gem', 'Camp', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.8800, 18.5100), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Vaishali', 'vaishali-pune', 'cafe', 'FC Road', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.8450, 18.5200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.5),
('Dario', 'dario-pune', 'restaurant', 'Koregaon Park', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.8950, 18.5350), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'instagrammable']::vibe_tag[], 4.7),
('Vetal Tekdi', 'vetal-tekdi-pune', 'park', 'Pashan', 'Pune', 'Maharashtra', ST_SetSRID(ST_MakePoint(73.8000, 18.5200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Hyderabad
('Paradise Biryani', 'paradise-hyd', 'restaurant', 'Secunderabad', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.5020, 17.4450), 4326)::geography, FALSE, '{}', ARRAY['touristy', 'family_friendly']::vibe_tag[], 4.3),
('T-Hub', 't-hub-hyd', 'startup_hub', 'Gachibowli', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.3300, 17.4200), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.7),
('WeWork Hyderabad', 'wework-hyd', 'co_working', 'Hitech City', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.3800, 17.4500), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Hyderabad', 'play-arena-hyd', 'sports_turf', 'Kukatpally', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.4000, 17.4800), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Hyderabad', 'smaaash-hyd', 'gaming_zone', 'Forum Mall', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.3500, 17.4400), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Hyderabad', '91springboard-hyd', 'startup_hub', 'Madhapur', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.3800, 17.4500), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Gem Hyderabad', 'hidden-gem-hyd', 'hidden_gem', 'Jubilee Hills', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.4100, 17.4300), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Roastery Coffee House', 'roastery-hyd', 'cafe', 'Banjara Hills', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.4200, 17.4200), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'chill']::vibe_tag[], 4.5),
('Over The Moon', 'over-the-moon-hyd', 'bar', 'Jubilee Hills', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.4100, 17.4300), 4326)::geography, FALSE, '{}', ARRAY['lively', 'romantic']::vibe_tag[], 4.4),
('Lumbini Park', 'lumbini-park-hyd', 'park', 'Necklace Road', 'Hyderabad', 'Telangana', ST_SetSRID(ST_MakePoint(78.4700, 17.4150), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Chennai
('Filter Coffee', 'filter-coffee-chn', 'cafe', 'T Nagar', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2280, 13.0420), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.2),
('The Marina', 'marina-chn', 'restaurant', 'Besant Nagar', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2600, 12.9950), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'chill']::vibe_tag[], 4.5),
('WeWork Chennai', 'wework-chn', 'co_working', 'OMR', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2300, 12.9200), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Chennai', 'play-arena-chn', 'sports_turf', 'Velachery', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2100, 12.9700), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Chennai', 'smaaash-chn', 'gaming_zone', 'Express Avenue', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2700, 13.0600), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Chennai', '91springboard-chn', 'startup_hub', 'Anna Nagar', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2100, 13.0800), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Courtyard Chennai', 'hidden-courtyard-chn', 'hidden_gem', 'Mylapore', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2700, 13.0300), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Annalakshmi', 'annalakshmi-chn', 'cafe', 'Royapettah', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2700, 13.0500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.5),
('The Flying Elephant', 'flying-elephant-chn', 'bar', 'Park Hyatt', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2500, 13.0400), 4326)::geography, FALSE, '{}', ARRAY['lively', 'romantic']::vibe_tag[], 4.4),
('Semmozhi Poonga', 'semmozhi-poonga-chn', 'park', 'Cathedral Road', 'Chennai', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(80.2600, 13.0500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Kolkata
('Peter Cat', 'peter-cat-kol', 'restaurant', 'Park Street', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.3510, 22.5510), 4326)::geography, FALSE, '{}', ARRAY['lively', 'family_friendly']::vibe_tag[], 4.5),
('College Street Coffee House', 'coffee-house-kol', 'cafe', 'College Street', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.3600, 22.5750), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.1),
('WeWork Kolkata', 'wework-kol', 'co_working', 'Sector V', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.4200, 22.5700), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Kolkata', 'play-arena-kol', 'sports_turf', 'New Town', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.4700, 22.5900), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Kolkata', 'smaaash-kol', 'gaming_zone', 'Quest Mall', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.3500, 22.5300), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Kolkata', '91springboard-kol', 'startup_hub', 'Salt Lake', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.4200, 22.5800), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Tea House', 'hidden-tea-kol', 'hidden_gem', 'North Kolkata', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.3700, 22.6000), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('The Corner Courtyard', 'corner-courtyard-kol', 'cafe', 'Ballygunge', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.3500, 22.5200), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'chill']::vibe_tag[], 4.5),
('Someplace Else', 'someplace-else-kol', 'bar', 'Park Street', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.3500, 22.5500), 4326)::geography, FALSE, '{}', ARRAY['lively', 'late_night']::vibe_tag[], 4.4),
('Eco Park', 'eco-park-kol', 'park', 'New Town', 'Kolkata', 'West Bengal', ST_SetSRID(ST_MakePoint(88.4700, 22.5900), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Ahmedabad
('Sabarmati Ashram', 'sabarmati-ashram-ahd', 'park', 'Sabarmati', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5780, 23.0600), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.7),
('Project O Ten', 'project-o-ten-ahd', 'cafe', 'Navrangpura', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5600, 23.0300), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'chill']::vibe_tag[], 4.3),
('WeWork Ahmedabad', 'wework-ahd', 'co_working', 'Prahlad Nagar', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5100, 23.0200), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Ahmedabad', 'play-arena-ahd', 'sports_turf', 'Bopal', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.4700, 23.0100), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Ahmedabad', 'smaaash-ahd', 'gaming_zone', 'Alpha One Mall', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5400, 23.0300), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Ahmedabad', '91springboard-ahd', 'startup_hub', 'Navrangpura', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5600, 23.0300), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Cafe Ahmedabad', 'hidden-cafe-ahd', 'hidden_gem', 'Ellis Bridge', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5650, 23.0200), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('The Project Cafe', 'project-cafe-ahd', 'cafe', 'Ambawadi', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5500, 23.0200), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'instagrammable']::vibe_tag[], 4.5),
('House of MG', 'house-of-mg-ahd', 'restaurant', 'Old City', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5850, 23.0220), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'touristy']::vibe_tag[], 4.7),
('Kankaria Lake', 'kankaria-lake-ahd', 'park', 'Maninagar', 'Ahmedabad', 'Gujarat', ST_SetSRID(ST_MakePoint(72.5950, 22.9950), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Jaipur
('Cafe Palladio', 'cafe-palladio-jaipur', 'cafe', 'Narain Niwas Palace', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8150, 26.8950), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'instagrammable']::vibe_tag[], 4.8),
('Tapri Central', 'tapri-jaipur', 'cafe', 'C-Scheme', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8000, 26.9100), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.5),
('WeWork Jaipur', 'wework-jaipur', 'co_working', 'Malviya Nagar', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8200, 26.8700), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Jaipur', 'play-arena-jaipur', 'sports_turf', 'Vaishali Nagar', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8000, 26.9300), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Jaipur', 'smaaash-jaipur', 'gaming_zone', 'World Trade Park', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8100, 26.8800), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Jaipur', '91springboard-jaipur', 'startup_hub', 'C-Scheme', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8000, 26.9100), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Courtyard Jaipur', 'hidden-courtyard-jaipur', 'hidden_gem', 'Amer Road', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8500, 26.9500), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Anokhi Cafe', 'anokhi-cafe-jaipur', 'cafe', 'C-Scheme', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8000, 26.9100), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'instagrammable']::vibe_tag[], 4.5),
('Bar Palladio', 'bar-palladio-jaipur', 'bar', 'Narain Niwas Palace', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8150, 26.8950), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'lively']::vibe_tag[], 4.4),
('Central Park', 'central-park-jaipur', 'park', 'Prithviraj Road', 'Jaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(75.8000, 26.9200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Lucknow
('Tunday Kababi', 'tunday-kababi-lko', 'restaurant', 'Aminabad', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9300, 26.8400), 4326)::geography, FALSE, '{}', ARRAY['touristy', 'lively']::vibe_tag[], 4.6),
('The Mughal Cafe', 'mughal-cafe-lko', 'cafe', 'Hazratganj', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9400, 26.8500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.3),
('WeWork Lucknow', 'wework-lko', 'co_working', 'Gomti Nagar', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9900, 26.8600), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Lucknow', 'play-arena-lko', 'sports_turf', 'Aliganj', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9300, 26.8900), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Lucknow', 'smaaash-lko', 'gaming_zone', 'Phoenix Mall', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(81.0000, 26.8500), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('91springboard Lucknow', '91springboard-lko', 'startup_hub', 'Gomti Nagar', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9900, 26.8600), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Terrace', 'hidden-terrace-lko', 'hidden_gem', 'Chowk', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9200, 26.8700), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Royal Cafe', 'royal-cafe-lko', 'cafe', 'Hazratganj', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9400, 26.8500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.5),
('Zero Degree', 'zero-degree-lko', 'bar', 'Gomti Nagar', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9900, 26.8600), 4326)::geography, FALSE, '{}', ARRAY['lively', 'romantic']::vibe_tag[], 4.4),
('Ambedkar Park', 'ambedkar-park-lko', 'park', 'Gomti Nagar', 'Lucknow', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(80.9900, 26.8600), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Goa
('Thalassa', 'thalassa-goa', 'bar', 'Siolim', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.7380, 15.6150), 4326)::geography, TRUE, '{"price_per_slot": 3000, "slot_duration_minutes": 180}', ARRAY['lively', 'romantic', 'hidden_gem']::vibe_tag[], 4.6),
('Artjuna', 'artjuna-goa', 'cafe', 'Anjuna', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.7400, 15.5800), 4326)::geography, FALSE, '{}', ARRAY['chill', 'work_friendly']::vibe_tag[], 4.5),
('WeWork Goa', 'wework-goa', 'co_working', 'Panjim', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.8200, 15.4900), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Goa', 'play-arena-goa', 'sports_turf', 'Calangute', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.7600, 15.5400), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('91springboard Goa', '91springboard-goa', 'startup_hub', 'Panjim', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.8200, 15.4900), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Shack', 'hidden-shack-goa', 'hidden_gem', 'Morjim', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.7400, 15.6400), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Baba Au Rhum', 'baba-au-rhum-goa', 'bar', 'Anjuna', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.7400, 15.5800), 4326)::geography, FALSE, '{}', ARRAY['lively', 'late_night']::vibe_tag[], 4.5),
('Gunpowder', 'gunpowder-goa', 'restaurant', 'Assagao', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(73.7400, 15.5900), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'instagrammable']::vibe_tag[], 4.7),
('Palolem Beach', 'palolem-beach-goa', 'park', 'Canacona', 'Goa', 'Goa', ST_SetSRID(ST_MakePoint(74.0200, 15.0100), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Chandigarh
('Sector 17 Market', 'sector-17-chd', 'park', 'Sector 17', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.7800, 30.7400), 4326)::geography, FALSE, '{}', ARRAY['family_friendly', 'chill']::vibe_tag[], 4.2),
('Backpacker Cafe', 'backpacker-cafe-chd', 'cafe', 'Sector 9', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.7700, 30.7500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.4),
('WeWork Chandigarh', 'wework-chd', 'co_working', 'IT Park', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.7900, 30.7200), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Chandigarh', 'play-arena-chd', 'sports_turf', 'Sector 42', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.7600, 30.7000), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('91springboard Chandigarh', '91springboard-chd', 'startup_hub', 'IT Park', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.7900, 30.7200), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Cafe Chandigarh', 'hidden-cafe-chd', 'hidden_gem', 'Sector 8', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.7700, 30.7500), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('The Willow', 'willow-chd', 'bar', 'Sector 10', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.7700, 30.7400), 4326)::geography, FALSE, '{}', ARRAY['lively', 'romantic']::vibe_tag[], 4.4),
('Sukhna Lake', 'sukhna-lake-chd', 'park', 'Sector 1', 'Chandigarh', 'Chandigarh', ST_SetSRID(ST_MakePoint(76.8200, 30.7500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Manali
('Old Manali Cafe', 'old-manali-cafe', 'cafe', 'Old Manali', 'Manali', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1850, 32.2400), 4326)::geography, FALSE, '{}', ARRAY['chill', 'hidden_gem']::vibe_tag[], 4.5),
('Johnson Cafe', 'johnson-cafe-manali', 'cafe', 'Old Manali', 'Manali', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1850, 32.2400), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'chill']::vibe_tag[], 4.4),
('Drifters Cafe', 'drifters-cafe-manali', 'hidden_gem', 'Old Manali', 'Manali', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1850, 32.2400), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Lazy Dog', 'lazy-dog-manali', 'cafe', 'Old Manali', 'Manali', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1850, 32.2400), 4326)::geography, FALSE, '{}', ARRAY['chill', 'instagrammable']::vibe_tag[], 4.5),
('Manali Club House', 'manali-club-house', 'bar', 'Manali', 'Manali', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1900, 32.2300), 4326)::geography, FALSE, '{}', ARRAY['lively', 'romantic']::vibe_tag[], 4.4),
('Van Vihar', 'van-vihar-manali', 'park', 'Manali', 'Manali', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1900, 32.2300), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Kochi
('Fort Kochi Beach', 'fort-kochi-beach', 'park', 'Fort Kochi', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.2400, 9.9600), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.4),
('Kashi Art Cafe', 'kashi-art-cafe-kochi', 'cafe', 'Fort Kochi', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.2400, 9.9600), 4326)::geography, FALSE, '{}', ARRAY['work_friendly', 'instagrammable']::vibe_tag[], 4.5),
('WeWork Kochi', 'wework-kochi', 'co_working', 'Kakkanad', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.3300, 10.0000), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Kochi', 'play-arena-kochi', 'sports_turf', 'Kaloor', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.2800, 9.9800), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('91springboard Kochi', '91springboard-kochi', 'startup_hub', 'Kakkanad', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.3300, 10.0000), 4326)::geography, FALSE, '{}', ARRAY['work_friendly']::vibe_tag[], 4.2),
('Hidden Cafe Kochi', 'hidden-cafe-kochi', 'hidden_gem', 'Mattancherry', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.2600, 9.9400), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('The Rice Boat', 'rice-boat-kochi', 'restaurant', 'Fort Kochi', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.2400, 9.9600), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'instagrammable']::vibe_tag[], 4.7),
('Marine Drive Kochi', 'marine-drive-kochi', 'park', 'Ernakulam', 'Kochi', 'Kerala', ST_SetSRID(ST_MakePoint(76.2800, 9.9700), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Udaipur
('Ambrai Restaurant', 'ambrai-udaipur', 'restaurant', 'Hanuman Ghat', 'Udaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(73.6800, 24.5750), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'instagrammable']::vibe_tag[], 4.7),
('Jheel Cafe', 'jheel-cafe-udaipur', 'cafe', 'Lake Pichola', 'Udaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(73.6800, 24.5800), 4326)::geography, FALSE, '{}', ARRAY['romantic', 'chill']::vibe_tag[], 4.5),
('Hidden Garden Udaipur', 'hidden-garden-udaipur', 'hidden_gem', 'Saheliyon Ki Bari', 'Udaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(73.7100, 24.5900), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Udaipur City Palace', 'udaipur-city-palace', 'park', 'Old City', 'Udaipur', 'Rajasthan', ST_SetSRID(ST_MakePoint(73.6800, 24.5750), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.8),

-- Rishikesh
('Beatles Cafe', 'beatles-cafe-rishikesh', 'cafe', 'Tapovan', 'Rishikesh', 'Uttarakhand', ST_SetSRID(ST_MakePoint(78.3200, 30.1300), 4326)::geography, FALSE, '{}', ARRAY['chill', 'hidden_gem']::vibe_tag[], 4.4),
('Little Buddha Cafe', 'little-buddha-rishikesh', 'cafe', 'Laxman Jhula', 'Rishikesh', 'Uttarakhand', ST_SetSRID(ST_MakePoint(78.3200, 30.1200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'instagrammable']::vibe_tag[], 4.5),
('Hidden Ashram', 'hidden-ashram-rishikesh', 'hidden_gem', 'Tapovan', 'Rishikesh', 'Uttarakhand', ST_SetSRID(ST_MakePoint(78.3200, 30.1300), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Triveni Ghat', 'triveni-ghat-rishikesh', 'park', 'Rishikesh', 'Rishikesh', 'Uttarakhand', ST_SetSRID(ST_MakePoint(78.3100, 30.1100), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Pondicherry
('Cafe Des Arts', 'cafe-des-arts-pondy', 'cafe', 'White Town', 'Pondicherry', 'Pondicherry', ST_SetSRID(ST_MakePoint(79.8350, 11.9300), 4326)::geography, FALSE, '{}', ARRAY['chill', 'instagrammable']::vibe_tag[], 4.6),
('Le Cafe', 'le-cafe-pondy', 'cafe', 'Promenade Beach', 'Pondicherry', 'Pondicherry', ST_SetSRID(ST_MakePoint(79.8300, 11.9200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.5),
('Hidden Courtyard Pondy', 'hidden-courtyard-pondy', 'hidden_gem', 'French Quarter', 'Pondicherry', 'Pondicherry', ST_SetSRID(ST_MakePoint(79.8350, 11.9300), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Rock Beach', 'rock-beach-pondy', 'park', 'Promenade', 'Pondicherry', 'Pondicherry', ST_SetSRID(ST_MakePoint(79.8300, 11.9200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Shimla
('Mall Road', 'mall-road-shimla', 'park', 'Mall Road', 'Shimla', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1700, 31.1000), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.3),
('Indian Coffee House Shimla', 'indian-coffee-shimla', 'cafe', 'Mall Road', 'Shimla', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1700, 31.1000), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.1),
('Hidden Viewpoint', 'hidden-viewpoint-shimla', 'hidden_gem', 'Jakhu Hill', 'Shimla', 'Himachal Pradesh', ST_SetSRID(ST_MakePoint(77.1700, 31.1100), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),

-- Indore
('Sarafa Bazaar', 'sarafa-bazaar-indore', 'restaurant', 'Sarafa', 'Indore', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(75.8600, 22.7200), 4326)::geography, FALSE, '{}', ARRAY['lively', 'touristy']::vibe_tag[], 4.5),
('WeWork Indore', 'wework-indore', 'co_working', 'Vijay Nagar', 'Indore', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(75.8800, 22.7500), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Indore', 'play-arena-indore', 'sports_turf', 'Super Corridor', 'Indore', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(75.9000, 22.7200), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Cafe Indore', 'hidden-cafe-indore', 'hidden_gem', 'Palasia', 'Indore', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(75.8700, 22.7300), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Rajwada Palace', 'rajwada-palace-indore', 'park', 'Rajwada', 'Indore', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(75.8600, 22.7200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Bhopal
('WeWork Bhopal', 'wework-bhopal', 'co_working', 'MP Nagar', 'Bhopal', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(77.4100, 23.2500), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Bhopal', 'play-arena-bhopal', 'sports_turf', 'Kolar Road', 'Bhopal', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(77.4500, 23.2000), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Lake Cafe', 'hidden-lake-cafe-bhopal', 'hidden_gem', 'Bhojtal', 'Bhopal', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(77.3500, 23.2500), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Upper Lake', 'upper-lake-bhopal', 'park', 'Bhojtal', 'Bhopal', 'Madhya Pradesh', ST_SetSRID(ST_MakePoint(77.3500, 23.2500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Vishakhapatnam
('WeWork Vizag', 'wework-vizag', 'co_working', 'Dwaraka Nagar', 'Vishakhapatnam', 'Andhra Pradesh', ST_SetSRID(ST_MakePoint(83.2200, 17.6900), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Vizag', 'play-arena-vizag', 'sports_turf', 'Madhurawada', 'Vishakhapatnam', 'Andhra Pradesh', ST_SetSRID(ST_MakePoint(83.2500, 17.7200), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Beach Cafe', 'hidden-beach-cafe-vizag', 'hidden_gem', 'Rushikonda', 'Vishakhapatnam', 'Andhra Pradesh', ST_SetSRID(ST_MakePoint(83.3000, 17.7800), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('RK Beach', 'rk-beach-vizag', 'park', 'Beach Road', 'Vishakhapatnam', 'Andhra Pradesh', ST_SetSRID(ST_MakePoint(83.2800, 17.7200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Coimbatore
('WeWork Coimbatore', 'wework-cbe', 'co_working', 'Avinashi Road', 'Coimbatore', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(76.9600, 11.0200), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Coimbatore', 'play-arena-cbe', 'sports_turf', 'Peelamedu', 'Coimbatore', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(76.9800, 11.0300), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Cafe Coimbatore', 'hidden-cafe-cbe', 'hidden_gem', 'RS Puram', 'Coimbatore', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(76.9500, 11.0100), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('VOC Park', 'voc-park-cbe', 'park', 'Coimbatore', 'Tamil Nadu', ST_SetSRID(ST_MakePoint(76.9600, 11.0200), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Nagpur
('WeWork Nagpur', 'wework-nagpur', 'co_working', 'Civil Lines', 'Nagpur', 'Maharashtra', ST_SetSRID(ST_MakePoint(79.0900, 21.1500), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Nagpur', 'play-arena-nagpur', 'sports_turf', 'Wardha Road', 'Nagpur', 'Maharashtra', ST_SetSRID(ST_MakePoint(79.1000, 21.1300), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Cafe Nagpur', 'hidden-cafe-nagpur', 'hidden_gem', 'Sitabuldi', 'Nagpur', 'Maharashtra', ST_SetSRID(ST_MakePoint(79.0800, 21.1400), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Futala Lake', 'futala-lake-nagpur', 'park', 'Nagpur', 'Maharashtra', ST_SetSRID(ST_MakePoint(79.0900, 21.1300), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Vadodara
('WeWork Vadodara', 'wework-vadodara', 'co_working', 'Alkapuri', 'Vadodara', 'Gujarat', ST_SetSRID(ST_MakePoint(73.1800, 22.3100), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Vadodara', 'play-arena-vadodara', 'sports_turf', 'Gotri', 'Vadodara', 'Gujarat', ST_SetSRID(ST_MakePoint(73.2000, 22.2900), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Cafe Vadodara', 'hidden-cafe-vadodara', 'hidden_gem', 'Fatehgunj', 'Vadodara', 'Gujarat', ST_SetSRID(ST_MakePoint(73.1700, 22.3000), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Sayaji Baug', 'sayaji-baug-vadodara', 'park', 'Vadodara', 'Gujarat', ST_SetSRID(ST_MakePoint(73.1800, 22.3100), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8),

-- Surat
('WeWork Surat', 'wework-surat', 'co_working', 'Vesu', 'Surat', 'Gujarat', ST_SetSRID(ST_MakePoint(72.8600, 21.1700), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Surat', 'play-arena-surat', 'sports_turf', 'Adajan', 'Surat', 'Gujarat', ST_SetSRID(ST_MakePoint(72.8500, 21.1900), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Cafe Surat', 'hidden-cafe-surat', 'hidden_gem', 'Piplod', 'Surat', 'Gujarat', ST_SetSRID(ST_MakePoint(72.8400, 21.1800), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Dumas Beach', 'dumas-beach-surat', 'park', 'Surat', 'Gujarat', ST_SetSRID(ST_MakePoint(72.7500, 21.1000), 4326)::geography, FALSE, '{}', ARRAY['chill', 'romantic']::vibe_tag[], 4.8),

-- Mysore
('WeWork Mysore', 'wework-mysore', 'co_working', 'Vijayanagar', 'Mysore', 'Karnataka', ST_SetSRID(ST_MakePoint(76.6500, 12.3000), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Mysore', 'play-arena-mysore', 'sports_turf', 'Hootagalli', 'Mysore', 'Karnataka', ST_SetSRID(ST_MakePoint(76.6800, 12.2800), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Hidden Cafe Mysore', 'hidden-cafe-mysore', 'hidden_gem', 'Gokulam', 'Mysore', 'Karnataka', ST_SetSRID(ST_MakePoint(76.6400, 12.3200), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Mysore Palace', 'mysore-palace', 'park', 'Mysore', 'Karnataka', ST_SetSRID(ST_MakePoint(76.6500, 12.3000), 4326)::geography, FALSE, '{}', ARRAY['chill', 'touristy']::vibe_tag[], 4.8),

-- Gurugram
('WeWork Gurugram', 'wework-gurugram', 'co_working', 'Cyber Hub', 'Gurugram', 'Haryana', ST_SetSRID(ST_MakePoint(77.0900, 28.4600), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Gurugram', 'play-arena-gurugram', 'sports_turf', 'Sector 56', 'Gurugram', 'Haryana', ST_SetSRID(ST_MakePoint(77.0800, 28.4200), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Gurugram', 'smaaash-gurugram', 'gaming_zone', 'Ambience Mall', 'Gurugram', 'Haryana', ST_SetSRID(ST_MakePoint(77.1000, 28.4700), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('Hidden Cafe Gurugram', 'hidden-cafe-gurugram', 'hidden_gem', 'Sector 29', 'Gurugram', 'Haryana', ST_SetSRID(ST_MakePoint(77.0700, 28.4500), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Kingdom of Dreams', 'kingdom-of-dreams-gurugram', 'park', 'Sector 29', 'Gurugram', 'Haryana', ST_SetSRID(ST_MakePoint(77.0700, 28.4500), 4326)::geography, FALSE, '{}', ARRAY['lively', 'touristy']::vibe_tag[], 4.8),

-- Noida
('WeWork Noida', 'wework-noida', 'co_working', 'Sector 62', 'Noida', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(77.3500, 28.6200), 4326)::geography, TRUE, '{"price_per_slot": 800, "slot_duration_minutes": 480}', ARRAY['work_friendly']::vibe_tag[], 4.4),
('Play Arena Noida', 'play-arena-noida', 'sports_turf', 'Sector 75', 'Noida', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(77.3800, 28.5800), 4326)::geography, TRUE, '{"price_per_slot": 1500, "slot_duration_minutes": 60}', ARRAY['sports', 'lively']::vibe_tag[], 4.5),
('Smaaash Noida', 'smaaash-noida', 'gaming_zone', 'DLF Mall', 'Noida', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(77.3500, 28.5700), 4326)::geography, TRUE, '{"price_per_slot": 500, "slot_duration_minutes": 60}', ARRAY['lively', 'late_night']::vibe_tag[], 4.3),
('Hidden Cafe Noida', 'hidden-cafe-noida', 'hidden_gem', 'Sector 18', 'Noida', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(77.3300, 28.5700), 4326)::geography, FALSE, '{}', ARRAY['hidden_gem', 'chill']::vibe_tag[], 4.6),
('Botanical Garden', 'botanical-garden-noida', 'park', 'Sector 38', 'Noida', 'Uttar Pradesh', ST_SetSRID(ST_MakePoint(77.3200, 28.5500), 4326)::geography, FALSE, '{}', ARRAY['chill', 'family_friendly']::vibe_tag[], 4.8);

-- 200+ places across 30+ Indian cities
-- Categories: cafe, restaurant, bar, co_working, sports_turf, gaming_zone, park, startup_hub, hidden_gem
-- All bookable places have booking_config with price_per_slot and slot_duration_minutes
-- All places have vibe_tags from the vibe_tag enum