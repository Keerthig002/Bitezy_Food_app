-- Demo catalogue only. Leave existing restaurants and menu items untouched.
INSERT INTO restaurants
    (name, description, image_url, cuisines, rating_avg, delivery_fee, delivery_time_min, veg_only, available, city)
SELECT 'Meghana Foods', 'Andhra-style chicken biryani in Bengaluru.',
       '/images/chicken-biryani.jpg', 'Biryani, Andhra', 4.3, 100, 30, FALSE, TRUE, 'Bengaluru'
FROM (SELECT 1) AS seed
LEFT JOIN restaurants r ON LOWER(TRIM(r.name)) = 'meghana foods'
    AND LOWER(TRIM(r.city)) IN ('bengaluru', 'bangalore', 'benglore')
WHERE r.id IS NULL;

INSERT INTO food_items
    (restaurant_id, category_id, name, description, price, veg, available, image_url)
SELECT r.id, c.id, 'Meghana Chicken Biryani', 'Spiced chicken with fragrant basmati rice.',
       350, FALSE, TRUE, '/images/chicken-biryani.jpg'
FROM restaurants r
JOIN categories c ON c.name = 'Biryani'
LEFT JOIN food_items f ON f.restaurant_id = r.id
    AND LOWER(TRIM(f.name)) IN ('meghana chicken biryani', 'meghana chicken biriyani')
WHERE LOWER(TRIM(r.name)) = 'meghana foods'
    AND LOWER(TRIM(r.city)) IN ('bengaluru', 'bangalore', 'benglore')
    AND f.id IS NULL
ORDER BY r.id
LIMIT 1;
