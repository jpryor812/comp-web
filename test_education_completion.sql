-- Test Education Completion for User
-- Replace 'YOUR_USER_ID_HERE' with the actual user_id from your profiles table
-- You can find your user_id by running: SELECT user_id FROM profiles WHERE email = 'your_email@example.com';

-- First, let's see what lessons are available
SELECT 
  el.id as lesson_id,
  el.title as lesson_title,
  ec.title as chapter_title,
  ec.order_index as chapter_order,
  el.order_index as lesson_order
FROM education_lessons el
JOIN education_chapters ec ON el.chapter_id = ec.id
ORDER BY ec.order_index, el.order_index
LIMIT 10;

-- Insert some test completion records
-- (Replace 'YOUR_USER_ID_HERE' with your actual user_id)
INSERT INTO education_user_progress (user_id, lesson_id, completed, created_at, updated_at)
VALUES 
  -- Complete first few lessons from the first chapter
  ('YOUR_USER_ID_HERE', (SELECT id FROM education_lessons ORDER BY order_index LIMIT 1), true, NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
  ('YOUR_USER_ID_HERE', (SELECT id FROM education_lessons ORDER BY order_index LIMIT 1 OFFSET 1), true, NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
  ('YOUR_USER_ID_HERE', (SELECT id FROM education_lessons ORDER BY order_index LIMIT 1 OFFSET 2), true, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
  ('YOUR_USER_ID_HERE', (SELECT id FROM education_lessons ORDER BY order_index LIMIT 1 OFFSET 3), true, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
  ('YOUR_USER_ID_HERE', (SELECT id FROM education_lessons ORDER BY order_index LIMIT 1 OFFSET 4), true, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day')
ON CONFLICT (user_id, lesson_id) DO NOTHING;

-- Update the cached lesson count in profiles table
UPDATE profiles 
SET 
  total_lessons_completed = (
    SELECT COUNT(*) 
    FROM education_user_progress 
    WHERE user_id = 'YOUR_USER_ID_HERE' AND completed = true
  ),
  updated_at = NOW()
WHERE user_id = 'YOUR_USER_ID_HERE';

-- Verify the insertions worked
SELECT 
  eup.user_id,
  el.title as lesson_title,
  ec.title as chapter_title,
  eup.created_at as completion_date
FROM education_user_progress eup
JOIN education_lessons el ON eup.lesson_id = el.id
JOIN education_chapters ec ON el.chapter_id = ec.id
WHERE eup.user_id = 'YOUR_USER_ID_HERE' AND eup.completed = true
ORDER BY eup.created_at DESC; 