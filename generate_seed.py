import random

categories = [
    'cafe', 'restaurant', 'bar', 'co_working', 'sports_turf',
    'gaming_zone', 'park', 'startup_hub', 'hidden_gem'
]
vibe_tags = [
    'chill', 'lively', 'romantic', 'work_friendly', 'family_friendly',
    'hidden_gem', 'touristy', 'late_night', 'instagrammable', 'sports'
]

cities = [
    ("Delhi", 28.6139, 77.2090),
    ("Mumbai", 19.0760, 72.8777),
    ("Bangalore", 12.9716, 77.5946),
    ("Hyderabad", 17.3850, 78.4867),
    ("Chennai", 13.0827, 80.2707),
    ("Kolkata", 22.5726, 88.3639),
    ("Pune", 18.5204, 73.8567),
    ("Ahmedabad", 23.0225, 72.5714),
    ("Jaipur", 26.9124, 75.7873),
    ("Lucknow", 26.8467, 80.9462)
]

print("-- Seed generated for ForWanderlog")
print("INSERT INTO public.places (name, slug, category, address, city, state, location, is_bookable, booking_config, vibe_tags, avg_rating) VALUES")

entries = []
for i in range(200):
    city_name, lat, lng = random.choice(cities)
    category = random.choice(categories)
    name = f"{category.replace('_', ' ').title()} {i+1} in {city_name}"
    slug = f"{name.lower().replace(' ', '-')}-{i+1}"
    is_bookable = category in ['sports_turf', 'gaming_zone', 'co_working']
    booking_config = '{"price_per_slot": 500, "slot_duration_minutes": 60}' if is_bookable else '{}'
    vibe = random.sample(vibe_tags, random.randint(1, 3))
    
    # Randomize location slightly around city center
    lat_rand = lat + random.uniform(-0.1, 0.1)
    lng_rand = lng + random.uniform(-0.1, 0.1)
    
    rating = round(random.uniform(3.5, 5.0), 2)
    
    entry = f"('{name}', '{slug}', '{category}', 'Address {i+1}', '{city_name}', 'State', ST_SetSRID(ST_MakePoint({lng_rand}, {lat_rand}), 4326)::geography, {str(is_bookable).upper()}, '{booking_config}', '{{\"{','.join(vibe)}\"}}', {rating})"
    entries.append(entry)

print(",\n".join(entries) + ";")
