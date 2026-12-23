-- Demo catalogue (delete for production; set FLYWAY_LOCATIONS=classpath:db/migration)

INSERT INTO categories (id,name,image_url) VALUES
(1,'Pizza','https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=70'),
(2,'Burgers','https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=70'),
(3,'Biryani','https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=70'),
(4,'North Indian','https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=70'),
(5,'South Indian','https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=70'),
(6,'Chinese','https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=70'),
(7,'Desserts','https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=70'),
(8,'Beverages','https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=70'),
(9,'Starters','https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70'),
(10,'Healthy','https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=70');

INSERT INTO restaurants (id,name,description,image_url,banner_url,cuisines,rating_avg,rating_count,delivery_fee,delivery_time_min,veg_only,available,address_line,city,lat,lng,offer) VALUES
(1,'Spice Route','Royal biryanis and slow-cooked curries from across India.','https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=70','Biryani, North Indian',4.5,1280,30,35,0,1,'80 Feet Road, Koramangala','Bengaluru',12.9352,77.6245,'20% OFF up to ₹100'),
(2,'Tandoori Tales','Smoky tandoor grills, kebabs and buttery gravies.','https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=70','North Indian, Mughlai',4.3,940,35,40,0,1,'100 Feet Road, Indiranagar','Bengaluru',12.9784,77.6408,'Free delivery above ₹499'),
(3,'Dosa Corner','Crisp dosas, fluffy idlis and filter coffee, 100% vegetarian.','https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=70','South Indian',4.6,2100,20,25,1,1,'11th Main, Jayanagar','Bengaluru',12.9299,77.5838,'Flat ₹50 OFF'),
(4,'Pizza Piazza','Wood-fired style pizzas, pastas and garlic bread.','https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=70','Pizza, Italian',4.2,760,40,30,0,1,'Brigade Road','Bengaluru',12.9716,77.607,'Buy 1 Get 1 on medium pizzas'),
(5,'Burger Barn','Juicy stacked burgers, fries and shakes.','https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=70','Burgers, American',4.1,620,25,25,0,1,'HSR Layout Sector 2','Bengaluru',12.9116,77.6389,'15% OFF on combos'),
(6,'Dragon Bowl','Wok-tossed noodles, rice bowls and dimsums.','https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=70','Chinese, Asian',4.0,540,30,35,0,1,'Whitefield Main Road','Bengaluru',12.9698,77.7499,NULL),
(7,'Sweet Tooth','Cakes, ice creams and cool beverages. Pure veg.','https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=70','Desserts, Beverages',4.7,1500,20,20,1,1,'Church Street','Bengaluru',12.9753,77.6046,'Free brownie on orders above ₹399'),
(8,'Green Bowl','Fresh salads, wraps and protein bowls. Pure veg.','https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=70','Healthy, Salads',4.4,410,30,30,1,1,'Residency Road','Bengaluru',12.9689,77.6012,NULL),
(9,'Bombay Bites','Mumbai street food classics and thalis.','https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=70','Street Food, North Indian',4.4,880,25,30,0,1,'Linking Road, Bandra','Mumbai',19.0653,72.8353,'10% OFF'),
(10,'Coastal Catch','Malabar and Mangalorean seafood plus appams.','https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=70','https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=70','Seafood, South Indian',4.3,390,45,45,0,1,'Marine Drive','Mumbai',18.944,72.8232,NULL);

SET @size3 = '[{"name":"Size","required":true,"options":[{"label":"Regular","price":0},{"label":"Medium","price":120},{"label":"Large","price":220}]}]';
SET @spice = '[{"name":"Spice level","required":true,"options":[{"label":"Medium","price":0},{"label":"Spicy","price":0},{"label":"Extra spicy","price":0}]}]';
SET @addcheese = '[{"name":"Extra","required":false,"options":[{"label":"Extra cheese","price":40},{"label":"Extra patty","price":70}]}]';
SET @sweet = '[{"name":"Sugar","required":true,"options":[{"label":"Regular","price":0},{"label":"Less sweet","price":0}]}]';

INSERT INTO food_items (restaurant_id,category_id,name,description,price,veg,available,image_url,customizations) VALUES
(1,3,'Hyderabadi Chicken Biryani','Dum-cooked basmati layered with spiced chicken, served with raita.',289,0,1,'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=70',@spice),
(1,3,'Mutton Biryani','Tender mutton pieces on fragrant saffron rice.',349,0,1,'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=70',@spice),
(1,3,'Veg Dum Biryani','Seasonal vegetables and paneer on aromatic rice.',229,1,1,'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=70',@spice),
(1,4,'Butter Chicken','Creamy tomato gravy with tandoori chicken.',319,0,1,'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=70',NULL),
(1,4,'Paneer Butter Masala','Soft paneer cubes in rich buttery gravy.',269,1,1,'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=70',NULL),
(1,9,'Chicken 65','Crispy fried chicken tossed with curry leaves.',199,0,1,'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70',NULL),
(2,4,'Dal Makhani','Slow-simmered black lentils finished with cream.',229,1,1,'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=70',NULL),
(2,4,'Kadai Paneer','Paneer with bell peppers in a spicy kadai masala.',259,1,1,'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=70',NULL),
(2,9,'Chicken Seekh Kebab','Minced chicken kebabs grilled in the tandoor.',249,0,1,'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70',NULL),
(2,9,'Paneer Tikka','Marinated paneer grilled with onions and peppers.',239,1,1,'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70',NULL),
(2,4,'Butter Naan','Soft tandoor-baked bread brushed with butter.',45,1,1,'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=70',NULL),
(2,3,'Chicken Dum Biryani','Fragrant rice cooked with marinated chicken.',279,0,1,'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=70',@spice),
(3,5,'Masala Dosa','Crispy dosa stuffed with spiced potato masala.',99,1,1,'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=70',NULL),
(3,5,'Idli Sambar (3 pcs)','Steamed rice cakes with sambar and chutneys.',69,1,1,'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=70',NULL),
(3,5,'Mysore Masala Dosa','Dosa smeared with red chutney and potato filling.',119,1,1,'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=70',NULL),
(3,5,'Medu Vada (2 pcs)','Crunchy lentil doughnuts with sambar.',79,1,1,'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=70',NULL),
(3,8,'Filter Coffee','Strong South Indian decoction coffee.',45,1,1,'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=70',NULL),
(4,1,'Margherita Pizza','Classic tomato, mozzarella and basil.',249,1,1,'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=70',@size3),
(4,1,'Pepperoni Pizza','Loaded with pepperoni and mozzarella.',349,0,1,'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=70',@size3),
(4,1,'Farmhouse Pizza','Capsicum, onion, mushroom and olives.',299,1,1,'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=70',@size3),
(4,9,'Garlic Bread','Toasted bread with garlic butter.',129,1,1,'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70',NULL),
(4,8,'Cold Coffee','Chilled creamy coffee.',119,1,1,'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=800&q=70',NULL),
(5,2,'Classic Veg Burger','Crispy veg patty with lettuce and mayo.',129,1,1,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=70',@addcheese),
(5,2,'Chicken Zinger Burger','Spicy crispy chicken fillet burger.',179,0,1,'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=70',@addcheese),
(5,2,'Double Cheese Chicken Burger','Two juicy patties with melted cheese.',239,0,1,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=70',@addcheese),
(5,9,'Peri Peri Fries','Crispy fries tossed in peri peri seasoning.',109,1,1,'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70',NULL),
(5,8,'Chocolate Shake','Thick chocolate milkshake.',149,1,1,'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=70',NULL),
(6,6,'Veg Hakka Noodles','Wok-tossed noodles with crunchy vegetables.',159,1,1,'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=70',NULL),
(6,6,'Chicken Fried Rice','Egg fried rice with shredded chicken.',189,0,1,'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=70',NULL),
(6,6,'Chilli Chicken Gravy','Chicken in spicy Indo-Chinese gravy.',229,0,1,'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=70',NULL),
(6,9,'Veg Steamed Momos (6 pcs)','Steamed dumplings with spicy dip.',119,1,1,'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70',NULL),
(6,9,'Chicken Dimsum (6 pcs)','Juicy chicken dimsums.',149,0,1,'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70',NULL),
(7,7,'Chocolate Truffle Cake Slice','Rich chocolate cake with ganache.',129,1,1,'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=70',NULL),
(7,7,'Hot Fudge Brownie Sundae','Warm brownie with vanilla ice cream.',169,1,1,'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=70',NULL),
(7,7,'Gulab Jamun (2 pcs)','Warm milk dumplings in sugar syrup.',69,1,1,'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=70',NULL),
(7,8,'Fresh Lime Soda','Sweet or salted fresh lime soda.',69,1,1,'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=800&q=70',@sweet),
(7,8,'Mango Smoothie','Alphonso mango blended with yoghurt.',139,1,1,'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=70',NULL),
(8,10,'Greek Salad Bowl','Cucumber, olives, feta and herbs.',189,1,1,'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=70',NULL),
(8,10,'Paneer Protein Bowl','Grilled paneer, quinoa and veggies.',249,1,1,'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=70',NULL),
(8,10,'Falafel Wrap','Falafel, hummus and crunchy veggies in a wrap.',169,1,1,'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=70',NULL),
(8,8,'Green Detox Juice','Spinach, cucumber and apple.',119,1,1,'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=800&q=70',NULL),
(9,9,'Pav Bhaji','Buttery mashed vegetable curry with pav.',139,1,1,'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70',NULL),
(9,9,'Vada Pav (2 pcs)','Mumbai favourite potato fritter burger.',59,1,1,'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70',NULL),
(9,4,'Chicken Tikka Masala','Charred chicken in tangy masala gravy.',289,0,1,'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=70',NULL),
(9,4,'Veg Thali','Dal, sabzi, rice, roti, salad and sweet.',199,1,1,'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=70',NULL),
(10,3,'Mangalorean Fish Curry Rice','Coconut-based fish curry with steamed rice.',299,0,1,'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=70',@spice),
(10,5,'Appam with Veg Stew','Lacy rice pancakes with coconut milk stew.',179,1,1,'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=70',NULL),
(10,9,'Prawn Ghee Roast','Spicy ghee-roasted prawns.',349,0,1,'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70',NULL),
(10,5,'Chicken Appam Combo','Appams with chicken stew.',239,0,1,'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=70',NULL);

INSERT INTO coupons (code,description,type,discount_value,min_order,max_discount,expires_at,active,usage_limit,per_user_limit) VALUES
('WELCOME50','50% off your order (up to ₹100)','PERCENT',50,199,100,'2035-12-31 23:59:59',1,NULL,1),
('FLAT100','Flat ₹100 off on orders above ₹599','FIXED',100,599,NULL,'2035-12-31 23:59:59',1,NULL,NULL),
('FEAST20','20% off up to ₹150 on orders above ₹299','PERCENT',20,299,150,'2035-12-31 23:59:59',1,1000,NULL),
('OLD10','Expired coupon (for testing error messages)','PERCENT',10,0,50,'2020-01-01 00:00:00',1,NULL,NULL);
