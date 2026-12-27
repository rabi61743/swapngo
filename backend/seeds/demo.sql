-- Sample sellers and listings, all marked as demo data. Safe to run twice.
-- Run:    psql -v ON_ERROR_STOP=1 -1 -d swapngo -f demo.sql
-- Remove: see demo_remove.sql
-- '!' is not a valid password hash, so nobody can log in to these accounts.
INSERT INTO users (email, password, name, city, state, zip_code, credits, created_at, updated_at) VALUES
  ('maya@demo.swapngo.invalid', '!', 'Maya (Demo)', 'Austin', 'TX', '78701', 50, now(), now()),
  ('jordan@demo.swapngo.invalid', '!', 'Jordan (Demo)', 'Denver', 'CO', '80202', 50, now(), now()),
  ('priya@demo.swapngo.invalid', '!', 'Priya (Demo)', 'Seattle', 'WA', '98101', 50, now(), now()),
  ('sam@demo.swapngo.invalid', '!', 'Sam (Demo)', 'Chicago', 'IL', '60601', 50, now(), now()),
  ('alex@demo.swapngo.invalid', '!', 'Alex (Demo)', 'New York', 'NY', '10001', 50, now(), now()),
  ('lena@demo.swapngo.invalid', '!', 'Lena (Demo)', 'San Francisco', 'CA', '94103', 50, now(), now())
ON CONFLICT (email) DO NOTHING;

WITH demo (n, seller, title, description, category, condition, credits, image) AS (
  VALUES
    (1, 'maya', 'Green velvet sofa', 'Three-seater with wooden legs. Too big for the new place. (Sample listing)', 'furniture', 'like_new', 85.0, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=400&fit=crop'),
    (2, 'maya', 'Dutch oven, orange', 'Enameled cast iron with lid. Small chip near the base. (Sample listing)', 'kitchenware', 'good', 26.0, 'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&h=400&fit=crop'),
    (3, 'maya', 'Countertop toaster oven', 'Fits a 12-inch pizza. Works well. (Sample listing)', 'appliances', 'good', 58.5, 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=600&h=400&fit=crop'),
    (4, 'maya', 'Wooden dining chair', 'Solid wood with a woven seat. One chair only. (Sample listing)', 'furniture', 'fair', 45.0, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=600&h=400&fit=crop'),
    (5, 'jordan', 'Single-speed bike', 'Steel frame with a leather saddle. New tires. (Sample listing)', 'sports', 'good', 32.5, 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&h=400&fit=crop'),
    (6, 'jordan', 'Gray tufted sofa', 'Comfortable two-seater from a pet-free home. (Sample listing)', 'furniture', 'good', 65.0, 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=600&h=400&fit=crop'),
    (7, 'jordan', 'Business book bundle', 'Eight startup and strategy titles. (Sample listing)', 'books', 'good', 9.75, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=400&fit=crop'),
    (8, 'jordan', 'Winter sweater set', 'Knit sweater and beanie, size M. (Sample listing)', 'clothing', 'like_new', 25.5, 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&h=400&fit=crop'),
    (9, 'priya', 'Wireless headphones', 'Over-ear, black. Case and cable included. (Sample listing)', 'electronics', 'like_new', 68.0, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=400&fit=crop'),
    (10, 'priya', 'Backlit mechanical keyboard', 'Blue backlight, full-size layout. (Sample listing)', 'electronics', 'good', 52.0, 'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=600&h=400&fit=crop'),
    (11, 'priya', 'Potted succulent', 'Low-maintenance plant in a mint ceramic pot. (Sample listing)', 'decor', 'new', 35, 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&h=400&fit=crop'),
    (12, 'priya', 'Vintage hardcover books', 'Assorted older hardcovers, about a dozen. (Sample listing)', 'books', 'fair', 6.75, 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&h=400&fit=crop'),
    (13, 'sam', 'Front-load washing machine', 'Compact washer. You will need two people to move it. (Sample listing)', 'appliances', 'good', 58.5, 'https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?w=600&h=400&fit=crop'),
    (14, 'sam', '15-inch laptop', 'Good for school or office work. Charger included. (Sample listing)', 'electronics', 'good', 52.0, 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&h=400&fit=crop'),
    (15, 'sam', 'T-shirt bundle', 'Ten plain T-shirts in mixed colors, size L. (Sample listing)', 'clothing', 'good', 19.5, 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&h=400&fit=crop'),
    (16, 'alex', 'Mid-century yellow armchair', 'A statement chair in great shape. (Sample listing)', 'furniture', 'like_new', 85.0, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=400&fit=crop'),
    (17, 'alex', 'Two used smartphones', 'Factory reset, with minor scratches. (Sample listing)', 'electronics', 'fair', 36.0, 'https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=600&h=400&fit=crop'),
    (18, 'alex', 'Jeans and striped tee', 'Two pairs of jeans and a tee, size S. (Sample listing)', 'clothing', 'good', 19.5, 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=600&h=400&fit=crop'),
    (19, 'lena', 'Glass blender jar', 'Heavy glass jar with a handle. Jar only, no base. (Sample listing)', 'appliances', 'worn', 22.5, 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&h=400&fit=crop'),
    (20, 'lena', 'Laptop and monitor desk', 'White desk with room for a monitor. Electronics not included. (Sample listing)', 'furniture', 'good', 65.0, 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=400&fit=crop'),
    (21, 'lena', 'Lounge chair set', 'Two gray lounge chairs with a side table. (Sample listing)', 'furniture', 'fair', 45.0, 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600&h=400&fit=crop'),
    (22, 'lena', 'Hardcover classics', 'Around twenty books from a home library. (Sample listing)', 'books', 'like_new', 12.75, 'https://images.unsplash.com/photo-1524578271613-d550eacf6090?w=600&h=400&fit=crop')
), added AS (
  INSERT INTO items (seller_id, title, description, category, condition, credits, city, state, zip_code, status, created_at, updated_at)
  SELECT u.id, d.title, d.description, d.category, d.condition, d.credits, u.city, u.state, u.zip_code, 'available',
         now() - d.n * interval '3 hours', now()
  FROM demo d JOIN users u ON u.email = d.seller || '@demo.swapngo.invalid'
  WHERE NOT EXISTS (SELECT 1 FROM items i WHERE i.seller_id = u.id AND i.title = d.title)
  RETURNING id, title
)
INSERT INTO item_images (item_id, url)
SELECT a.id, d.image FROM added a JOIN demo d USING (title);
