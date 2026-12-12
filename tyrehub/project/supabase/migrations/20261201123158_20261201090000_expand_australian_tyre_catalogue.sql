/*
# Expand Australian tyre catalogue

## Summary
Adds a broad range of commonly available Australian-market tyre models and sizes to the existing `products` catalogue. Existing products are not changed, deleted, or replaced.

## New catalogue entries
- 36 new products across Bridgestone, Michelin, Pirelli, Goodyear, Continental, Dunlop, Hankook, Yokohama, Toyo, BFGoodrich, Falken, Kumho, Maxxis, Giti, and Cooper.
- Covers passenger cars, SUVs and 4x4s, performance vehicles, all-terrain driving, and light commercial vehicles.
- Includes common Australian fitment sizes from 16-inch through 20-inch applications.

## Modified tables
- `products`: inserts only new rows identified by their unique `slug`. No existing product values are modified.

## Security
- No RLS, grants, policies, or authentication changes.
- New rows use the existing public read access and authenticated Admin write access already configured for `products`.

## Important notes
1. The migration is safe to re-run because duplicate slugs are ignored.
2. Product records are created with database-generated IDs; stable slugs are used for idempotency.
3. Products do not include image URLs, so the existing catalogue placeholder remains available until images are added through the Admin dashboard.
4. Prices are displayed in Australian dollars and can be adjusted through the existing Admin product editor.
*/

INSERT INTO products (
  slug, name, brand, size, category, terrain, condition, price, original_price,
  rating, reviews, in_stock, warranty_km, fuel_efficiency, wet_grip, noise_db,
  features, description, tread_depth_mm, load_index, speed_rating, tread_remaining
)
VALUES
  (
    'bridgestone-alenza-001', 'Alenza 001', 'Bridgestone', '235/55 R19 105W', 'SUV & 4x4', 'Summer', 'New',
    329, 369, 4.7, 186, true, 60000, 'C', 'A', 70,
    ARRAY['SUV touring performance', 'Confident wet braking', 'Quiet highway comfort'],
    'A premium SUV touring tyre designed for confident wet-road braking, stable highway handling and a refined ride across Australian conditions.',
    8.0, 105, 'W', NULL
  ),
  (
    'bridgestone-dueler-h-t-684-iii', 'Dueler H/T 684 III', 'Bridgestone', '265/65 R17 112H', 'SUV & 4x4', 'All-Season', 'New',
    279, 319, 4.6, 142, true, 65000, 'D', 'B', 71,
    ARRAY['Highway terrain tread', 'Stable SUV handling', 'Even-wear design'],
    'A dependable highway-terrain tyre for family SUVs and 4WDs, balancing long wear with comfortable road manners and reliable wet grip.',
    10.0, 112, 'H', NULL
  ),
  (
    'bridgestone-potenza-sport', 'Potenza Sport', 'Bridgestone', '245/40 R18 97Y', 'Performance', 'Summer', 'New',
    359, 399, 4.8, 224, true, 40000, 'C', 'A', 72,
    ARRAY['High-speed cornering', 'Sharp steering response', 'Dry and wet grip'],
    'An ultra-high-performance tyre for drivers who want precise steering, strong cornering support and confident braking on Australian roads.',
    7.5, 97, 'Y', NULL
  ),
  (
    'michelin-agilis-3', 'Agilis 3', 'Michelin', '215/65 R16C 109/107T', 'Light Truck', 'All-Season', 'New',
    289, 329, 4.7, 98, true, 70000, 'B', 'B', 70,
    ARRAY['Commercial durability', 'Long service life', 'Wet-road confidence'],
    'A durable commercial-vehicle tyre built for Australian delivery, trade and fleet use with strong mileage and dependable wet-road control.',
    10.5, 109, 'T', NULL
  ),
  (
    'michelin-latitude-tour-hp', 'Latitude Tour HP', 'Michelin', '235/60 R18 103V', 'SUV & 4x4', 'All-Season', 'New',
    319, 359, 4.7, 165, true, 70000, 'B', 'A', 69,
    ARRAY['Premium SUV comfort', 'Long tread life', 'All-weather braking'],
    'A premium SUV touring tyre offering a smooth, quiet drive with long tread life and reassuring braking in wet conditions.',
    8.5, 103, 'V', NULL
  ),
  (
    'michelin-pilot-sport-5', 'Pilot Sport 5', 'Michelin', '225/45 R18 95Y', 'Performance', 'Summer', 'New',
    329, 369, 4.9, 302, true, 45000, 'C', 'A', 71,
    ARRAY['Responsive handling', 'Long-lasting performance', 'Wet and dry grip'],
    'A road-focused performance tyre with precise steering feel, strong wet grip and lasting high-performance capability for Australian drivers.',
    7.5, 95, 'Y', NULL
  ),
  (
    'pirelli-scorpion-verde', 'Scorpion Verde', 'Pirelli', '235/55 R19 105V', 'SUV & 4x4', 'All-Season', 'New',
    309, 349, 4.6, 129, true, 65000, 'B', 'B', 70,
    ARRAY['SUV road comfort', 'Reduced rolling resistance', 'Wet handling stability'],
    'A fuel-conscious SUV tyre engineered for quiet road comfort, stable handling and confident wet-weather performance.',
    8.2, 105, 'V', NULL
  ),
  (
    'pirelli-scorpion-all-terrain-plus', 'Scorpion All Terrain Plus', 'Pirelli', '265/70 R17 115T', 'SUV & 4x4', 'All-Terrain', 'New',
    339, 379, 4.6, 117, true, 70000, 'D', 'C', 74,
    ARRAY['On-road all-terrain balance', 'Stone ejectors', 'Reinforced sidewalls'],
    'A versatile all-terrain tyre for Australian touring, combining highway comfort with extra durability for gravel, dirt and light off-road use.',
    12.0, 115, 'T', NULL
  ),
  (
    'pirelli-cinturato-p7', 'Cinturato P7', 'Pirelli', '225/50 R17 98W', 'Passenger', 'Summer', 'New',
    239, 269, 4.5, 178, true, 50000, 'B', 'A', 69,
    ARRAY['Touring comfort', 'Wet braking control', 'Low rolling resistance'],
    'A premium touring tyre for sedans and wagons, balancing quiet comfort, efficient rolling and strong wet-road braking.',
    7.8, 98, 'W', NULL
  ),
  (
    'goodyear-assurance-triplemax-2', 'Assurance TripleMax 2', 'Goodyear', '205/55 R16 91V', 'Passenger', 'All-Season', 'New',
    159, 189, 4.5, 264, true, 60000, 'B', 'A', 69,
    ARRAY['Wet braking performance', 'Everyday comfort', 'Even tread wear'],
    'A practical passenger tyre for popular hatchbacks and sedans, offering dependable wet braking and comfortable everyday driving.',
    8.0, 91, 'V', NULL
  ),
  (
    'goodyear-eagle-f1-asymmetric-6', 'Eagle F1 Asymmetric 6', 'Goodyear', '245/40 R19 98Y', 'Performance', 'Summer', 'New',
    389, 429, 4.8, 198, true, 45000, 'C', 'A', 71,
    ARRAY['Ultra-high-performance grip', 'Precise steering', 'Strong wet braking'],
    'A high-performance road tyre with responsive handling and confident dry and wet grip for sports sedans and performance vehicles.',
    7.6, 98, 'Y', NULL
  ),
  (
    'goodyear-wrangler-all-terrain-adventure', 'Wrangler All-Terrain Adventure', 'Goodyear', '265/60 R18 110T', 'SUV & 4x4', 'All-Terrain', 'New',
    319, 359, 4.6, 153, true, 70000, 'D', 'C', 73,
    ARRAY['Durable all-terrain casing', 'Traction on gravel and dirt', 'Highway stability'],
    'A durable all-terrain tyre for touring 4WDs, delivering confident highway manners and dependable traction on gravel and dirt roads.',
    12.0, 110, 'T', NULL
  ),
  (
    'continental-ultracontact-uc7', 'UltraContact UC7', 'Continental', '205/55 R16 91V', 'Passenger', 'All-Season', 'New',
    169, 199, 4.6, 206, true, 60000, 'B', 'A', 69,
    ARRAY['Wet braking confidence', 'Quiet ride pattern', 'Long mileage compound'],
    'A balanced everyday tyre with a quiet ride, dependable wet braking and long-wearing performance for Australian city and highway driving.',
    8.0, 91, 'V', NULL
  ),
  (
    'continental-premiumcontact-7', 'PremiumContact 7', 'Continental', '225/50 R17 98Y', 'Passenger', 'Summer', 'New',
    249, 289, 4.7, 141, true, 55000, 'B', 'A', 70,
    ARRAY['Comfort-focused handling', 'Short wet braking', 'Stable cornering'],
    'A premium passenger tyre that combines comfortable ride quality with secure braking and stable cornering for Australian road trips.',
    8.0, 98, 'Y', NULL
  ),
  (
    'continental-crosscontact-lx25', 'CrossContact LX25', 'Continental', '235/60 R18 103H', 'SUV & 4x4', 'All-Season', 'New',
    299, 339, 4.6, 88, true, 65000, 'B', 'B', 70,
    ARRAY['SUV touring comfort', 'All-season traction', 'Low road noise'],
    'A quiet SUV touring tyre designed for comfortable highway travel, predictable handling and reliable all-season traction.',
    9.0, 103, 'H', NULL
  ),
  (
    'dunlop-grandtrek-at5', 'Grandtrek AT5', 'Dunlop', '265/65 R17 112T', 'SUV & 4x4', 'All-Terrain', 'New',
    279, 319, 4.5, 134, true, 65000, 'D', 'C', 73,
    ARRAY['All-terrain versatility', 'Stone-resistant tread', 'Stable highway ride'],
    'An Australian-ready all-terrain tyre for SUVs and 4WDs, designed to handle sealed roads, gravel touring and everyday off-road use.',
    12.0, 112, 'T', NULL
  ),
  (
    'dunlop-sp-sport-lm705', 'SP Sport LM705', 'Dunlop', '215/55 R17 94V', 'Passenger', 'All-Season', 'New',
    179, 209, 4.4, 112, true, 55000, 'B', 'B', 69,
    ARRAY['Comfortable touring ride', 'Long tread life', 'Reliable wet grip'],
    'A comfortable touring tyre for family sedans and wagons, offering reliable grip and long-wearing value for daily Australian driving.',
    7.8, 94, 'V', NULL
  ),
  (
    'hankook-dynapro-at2-rf11', 'Dynapro AT2 RF11', 'Hankook', '265/70 R16 112T', 'SUV & 4x4', 'All-Terrain', 'New',
    269, 309, 4.6, 119, true, 70000, 'D', 'C', 74,
    ARRAY['Aggressive all-terrain tread', 'Reinforced sidewall', 'Wet and gravel traction'],
    'A tough all-terrain tyre for Australian 4WD touring with reinforced sidewalls, strong gravel traction and stable road handling.',
    12.5, 112, 'T', NULL
  ),
  (
    'hankook-ventus-prime4', 'Ventus Prime4', 'Hankook', '215/55 R17 98W', 'Passenger', 'Summer', 'New',
    189, 219, 4.5, 94, true, 60000, 'B', 'A', 69,
    ARRAY['Comfortable road manners', 'Wet braking grip', 'Even wear performance'],
    'A refined passenger tyre with a comfortable ride, strong wet-road braking and efficient long-term performance.',
    8.0, 98, 'W', NULL
  ),
  (
    'yokohama-bluearth-gt-ae51', 'BluEarth-GT AE51', 'Yokohama', '215/55 R17 94V', 'Passenger', 'Summer', 'New',
    189, 219, 4.5, 86, true, 55000, 'B', 'A', 69,
    ARRAY['Touring comfort', 'Wet-weather control', 'Fuel-efficient compound'],
    'A touring tyre for sedans and small SUVs, tuned for quiet comfort, responsive handling and efficient everyday driving.',
    7.8, 94, 'V', NULL
  ),
  (
    'yokohama-geolandar-x-at-g016', 'Geolandar X-AT G016', 'Yokohama', '265/70 R17 115T', 'SUV & 4x4', 'All-Terrain', 'New',
    349, 389, 4.7, 104, true, 75000, 'D', 'C', 75,
    ARRAY['Extra-tough all-terrain tread', 'Sidewall protection', 'Long-distance touring durability'],
    'A rugged all-terrain tyre for serious Australian touring, with strong sidewall protection and dependable traction across varied surfaces.',
    13.0, 115, 'T', NULL
  ),
  (
    'toyo-open-country-at3', 'Open Country A/T III', 'Toyo', '265/65 R17 112T', 'SUV & 4x4', 'All-Terrain', 'New',
    309, 349, 4.7, 126, true, 70000, 'D', 'C', 73,
    ARRAY['All-terrain traction', 'Long-wearing compound', 'Quiet road performance'],
    'A versatile all-terrain tyre made for Australian touring, combining confident dirt-road traction with comfortable sealed-road behaviour.',
    12.5, 112, 'T', NULL
  ),
  (
    'toyo-proxes-sport-2', 'Proxes Sport 2', 'Toyo', '225/40 R18 92Y', 'Performance', 'Summer', 'New',
    279, 319, 4.6, 73, true, 40000, 'C', 'A', 71,
    ARRAY['Sporty steering response', 'Dry cornering grip', 'Wet-road confidence'],
    'A sporty road tyre for drivers who value precise steering, responsive cornering and strong grip in wet and dry conditions.',
    7.5, 92, 'Y', NULL
  ),
  (
    'toyo-celsius-as2', 'Celsius AS2', 'Toyo', '215/60 R16 95H', 'Passenger', 'All-Season', 'New',
    179, 209, 4.4, 52, true, 60000, 'B', 'B', 70,
    ARRAY['All-weather versatility', 'Wet and light-cold traction', 'Comfortable touring ride'],
    'A versatile all-season tyre for family vehicles, offering dependable grip and comfort through changing Australian conditions.',
    8.5, 95, 'H', NULL
  ),
  (
    'bfgoodrich-all-terrain-ta-ko2', 'All-Terrain T/A KO2', 'BFGoodrich', '265/70 R17 115S', 'SUV & 4x4', 'All-Terrain', 'New',
    359, 399, 4.8, 246, true, 80000, 'E', 'C', 76,
    ARRAY['Rugged off-road traction', 'Stone ejector bars', 'Severe-duty sidewalls'],
    'A proven all-terrain tyre for Australian 4WD touring, built with rugged sidewalls and strong traction for gravel, sand and rocky tracks.',
    14.0, 115, 'S', NULL
  ),
  (
    'bfgoodrich-advantage-ta-sport', 'Advantage T/A Sport', 'BFGoodrich', '215/60 R16 95V', 'Passenger', 'All-Season', 'New',
    169, 199, 4.4, 61, true, 55000, 'B', 'B', 70,
    ARRAY['All-season road grip', 'Responsive steering', 'Treadwear durability'],
    'A confident all-season passenger tyre with responsive steering and durable tread for everyday Australian commuting.',
    8.0, 95, 'V', NULL
  ),
  (
    'falken-wildpeak-at3w', 'Wildpeak A/T3W', 'Falken', '265/70 R17 115T', 'SUV & 4x4', 'All-Terrain', 'New',
    329, 369, 4.7, 139, true, 75000, 'D', 'C', 74,
    ARRAY['All-terrain touring tread', 'Heat diffuser technology', 'Deep wet-weather grooves'],
    'A capable all-terrain tyre for Australian 4WDs, combining strong touring durability with dependable wet, gravel and dirt traction.',
    13.0, 115, 'T', NULL
  ),
  (
    'falken-azenis-fk520', 'Azenis FK520', 'Falken', '245/40 R18 97Y', 'Performance', 'Summer', 'New',
    299, 339, 4.6, 67, true, 45000, 'C', 'A', 71,
    ARRAY['High-speed stability', 'Precise cornering', 'Wet braking control'],
    'A performance road tyre delivering precise steering, stable high-speed handling and confident wet-road braking.',
    7.5, 97, 'Y', NULL
  ),
  (
    'kumho-crugen-hp71', 'Crugen HP71', 'Kumho', '235/55 R18 100V', 'SUV & 4x4', 'All-Season', 'New',
    229, 269, 4.5, 75, true, 60000, 'C', 'B', 71,
    ARRAY['SUV touring comfort', 'Stable cornering', 'Long-wearing tread'],
    'A comfortable SUV touring tyre designed for smooth highway travel, stable cornering and long-lasting everyday value.',
    9.0, 100, 'V', NULL
  ),
  (
    'kumho-ecsta-ps71', 'Ecsta PS71', 'Kumho', '225/45 R18 95Y', 'Performance', 'Summer', 'New',
    219, 249, 4.5, 91, true, 40000, 'C', 'A', 71,
    ARRAY['Sporty handling', 'Silica wet-grip compound', 'High-speed stability'],
    'A value-focused performance tyre with sporty handling, reliable wet grip and stable high-speed road manners.',
    7.5, 95, 'Y', NULL
  ),
  (
    'maxxis-razr-at811', 'RZ-AT811 Razr All-Terrain', 'Maxxis', '265/70 R17 115T', 'SUV & 4x4', 'All-Terrain', 'New',
    299, 339, 4.6, 84, true, 70000, 'D', 'C', 74,
    ARRAY['Tough all-terrain construction', 'Stone-resistant tread', 'Stable highway handling'],
    'A durable all-terrain option for Australian 4WDs, built for mixed highway, gravel and light off-road touring.',
    12.5, 115, 'T', NULL
  ),
  (
    'maxxis-premitra-hp5', 'Premitra HP5', 'Maxxis', '215/55 R17 94V', 'Passenger', 'Summer', 'New',
    159, 189, 4.4, 58, true, 55000, 'B', 'B', 69,
    ARRAY['Comfortable touring', 'Wet-road traction', 'Low rolling resistance'],
    'An affordable touring tyre for sedans and hatchbacks with comfortable road manners and dependable wet-weather traction.',
    7.8, 94, 'V', NULL
  ),
  (
    'giti-control-288', 'Control 288', 'Giti', '205/55 R16 91V', 'Passenger', 'All-Season', 'New',
    139, 169, 4.3, 47, true, 50000, 'B', 'B', 70,
    ARRAY['Everyday value', 'Comfortable ride', 'Reliable wet grip'],
    'A practical value tyre for popular Australian hatchbacks and sedans, offering comfort and dependable daily-road performance.',
    7.8, 91, 'V', NULL
  ),
  (
    'giti-savero-ht-plus', 'Savero HT Plus', 'Giti', '265/65 R17 112H', 'SUV & 4x4', 'All-Season', 'New',
    239, 279, 4.4, 63, true, 60000, 'D', 'B', 72,
    ARRAY['Highway SUV tread', 'Even wear', 'Comfortable road handling'],
    'A practical highway-terrain tyre for SUVs and 4WDs, offering stable road handling and long-wearing value.',
    10.0, 112, 'H', NULL
  ),
  (
    'cooper-discoverer-at3-4s', 'Discoverer AT3 4S', 'Cooper', '265/65 R17 112T', 'SUV & 4x4', 'All-Terrain', 'New',
    319, 359, 4.7, 111, true, 70000, 'D', 'C', 74,
    ARRAY['All-terrain touring capability', 'Wet traction grooves', 'Durable tread compound'],
    'A dependable all-terrain tyre for Australian touring, combining wet-road confidence with durable performance on gravel and dirt.',
    12.5, 112, 'T', NULL
  ),
  (
    'cooper-zeon-ltz', 'Zeon LTZ', 'Cooper', '265/70 R16 112S', 'SUV & 4x4', 'All-Terrain', 'New',
    289, 329, 4.5, 89, true, 65000, 'D', 'C', 75,
    ARRAY['4WD all-terrain traction', 'Reinforced construction', 'Highway ride comfort'],
    'A strong all-terrain tyre for 4WD owners who need durable mixed-surface traction without giving up comfortable highway travel.',
    12.0, 112, 'S', NULL
  )
ON CONFLICT (slug) DO NOTHING;