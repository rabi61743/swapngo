-- Removes the sample data from demo.sql, including messages and reviews on it.
-- Credits that real users spent on demo items are not refunded.
-- Run: psql -v ON_ERROR_STOP=1 -1 -d swapngo -f demo_remove.sql
CREATE TEMP TABLE demo_users ON COMMIT DROP AS SELECT id FROM users WHERE email LIKE '%@demo.swapngo.invalid';
CREATE TEMP TABLE demo_items ON COMMIT DROP AS SELECT id FROM items WHERE seller_id IN (SELECT id FROM demo_users);
CREATE TEMP TABLE demo_convs ON COMMIT DROP AS
  SELECT id FROM conversations WHERE item_id IN (SELECT id FROM demo_items)
  UNION SELECT conversation_id FROM conversation_participants WHERE user_id IN (SELECT id FROM demo_users);
DELETE FROM messages WHERE conversation_id IN (SELECT id FROM demo_convs);
DELETE FROM conversation_participants WHERE conversation_id IN (SELECT id FROM demo_convs);
DELETE FROM conversations WHERE id IN (SELECT id FROM demo_convs);
DELETE FROM reviews WHERE item_id IN (SELECT id FROM demo_items);
DELETE FROM transactions WHERE user_id IN (SELECT id FROM demo_users);
UPDATE transactions SET item_id = NULL WHERE item_id IN (SELECT id FROM demo_items);
DELETE FROM item_images WHERE item_id IN (SELECT id FROM demo_items);
DELETE FROM items WHERE id IN (SELECT id FROM demo_items);
DELETE FROM users WHERE id IN (SELECT id FROM demo_users);
