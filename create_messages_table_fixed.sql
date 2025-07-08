-- ============================================
-- MESSAGING SYSTEM DATABASE SETUP (FIXED)
-- ============================================

-- APPROACH 1: Add unique constraint to profiles.user_id (RECOMMENDED)
-- This adds a unique constraint to profiles.user_id if it doesn't already exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'profiles_user_id_unique' 
        AND table_name = 'profiles'
    ) THEN
        ALTER TABLE profiles ADD CONSTRAINT profiles_user_id_unique UNIQUE (user_id);
    END IF;
END $$;

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id uuid REFERENCES profiles(user_id) NOT NULL,
  recipient_id uuid REFERENCES profiles(user_id) NOT NULL,
  subject text,
  message_text text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  read_at timestamp with time zone,
  is_read boolean DEFAULT false,
  conversation_id uuid,
  reply_to uuid REFERENCES messages(id)
);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient_id ON messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS policies for messages
-- Users can only see messages they sent or received
CREATE POLICY "Users can view their own messages" ON messages
FOR SELECT
USING (
  auth.uid() = sender_id OR auth.uid() = recipient_id
);

-- Users can insert messages where they are the sender
CREATE POLICY "Users can send messages" ON messages
FOR INSERT
WITH CHECK (
  auth.uid() = sender_id
);

-- Users can update messages they received (to mark as read)
CREATE POLICY "Users can update messages they received" ON messages
FOR UPDATE
USING (
  auth.uid() = recipient_id
);

-- Create a view for message conversations
CREATE OR REPLACE VIEW message_conversations AS
WITH conversation_messages AS (
  SELECT 
    m.*,
    sender.first_name as sender_first_name,
    sender.last_name as sender_last_name,
    sender.user_type as sender_user_type,
    recipient.first_name as recipient_first_name,
    recipient.last_name as recipient_last_name,
    recipient.user_type as recipient_user_type,
    ROW_NUMBER() OVER (PARTITION BY 
      CASE 
        WHEN sender_id < recipient_id 
        THEN sender_id || '-' || recipient_id 
        ELSE recipient_id || '-' || sender_id 
      END 
      ORDER BY created_at DESC
    ) as rn
  FROM messages m
  JOIN profiles sender ON m.sender_id = sender.user_id
  JOIN profiles recipient ON m.recipient_id = recipient.user_id
)
SELECT * FROM conversation_messages WHERE rn = 1;

-- Function to get unread message count
CREATE OR REPLACE FUNCTION get_unread_message_count(user_id uuid)
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::integer
    FROM messages
    WHERE recipient_id = user_id AND is_read = false
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON messages TO anon;
GRANT SELECT, INSERT, UPDATE ON messages TO authenticated;
GRANT SELECT ON message_conversations TO anon;
GRANT SELECT ON message_conversations TO authenticated;
GRANT EXECUTE ON FUNCTION get_unread_message_count TO anon;
GRANT EXECUTE ON FUNCTION get_unread_message_count TO authenticated;

-- ============================================
-- ALTERNATIVE APPROACH (if above doesn't work)
-- ============================================

/*
If the above approach doesn't work, you can try this alternative:

-- Drop the messages table if it was partially created
DROP TABLE IF EXISTS messages CASCADE;

-- Option 1: Reference the profiles table's primary key instead
CREATE TABLE messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id uuid REFERENCES profiles(id) NOT NULL,
  recipient_id uuid REFERENCES profiles(id) NOT NULL,
  subject text,
  message_text text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  read_at timestamp with time zone,
  is_read boolean DEFAULT false,
  conversation_id uuid,
  reply_to uuid REFERENCES messages(id)
);

-- Then update the code to use profiles.id instead of profiles.user_id
-- You would need to modify the functions in utils/supabase.js accordingly

-- Option 2: Create messages without foreign key constraints
CREATE TABLE messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id uuid NOT NULL,
  recipient_id uuid NOT NULL,
  subject text,
  message_text text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  read_at timestamp with time zone,
  is_read boolean DEFAULT false,
  conversation_id uuid,
  reply_to uuid REFERENCES messages(id)
);

-- This approach relies on application-level validation instead of database constraints
*/ 