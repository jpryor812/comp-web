# Messaging System Setup & Usage Guide

## Overview

The messaging system enables direct communication between recruiters and students in the platform. Recruiters can send messages to students, and both parties can engage in real-time conversations through a popup chat interface.

## Features

- ✅ **Real-time messaging** between recruiters and students
- ✅ **Message status tracking** (read/unread)
- ✅ **Popup chat interface** for seamless communication
- ✅ **Message count badges** showing unread message counts
- ✅ **Conversation history** with threaded messages
- ✅ **Role-based access** (only recruiters can initiate conversations)
- ✅ **Responsive design** for mobile and desktop

## Database Setup

### 1. Run the SQL Migration

Execute the SQL commands in `create_messages_table.sql` in your Supabase SQL editor:

```sql
-- This will create:
-- - messages table with proper foreign keys
-- - Row Level Security (RLS) policies
-- - Indexes for performance
-- - A view for conversation management
-- - Helper functions for unread counts
```

### 2. Verify Setup

After running the migration, verify in your Supabase dashboard:
- ✅ `messages` table exists
- ✅ RLS is enabled on the messages table
- ✅ Policies are created for SELECT, INSERT, and UPDATE
- ✅ View `message_conversations` exists
- ✅ Function `get_unread_message_count` exists

## Components

### 1. MessagingChatPopup

Main chat interface component that provides:
- Real-time message loading
- Message sending functionality
- Auto-scroll to latest messages
- Message status tracking
- Error handling and loading states

**Usage:**
```tsx
<MessagingChatPopup
  isOpen={isOpen}
  onClose={onClose}
  recipientId="user-id-here"
  currentUserId="current-user-id"
/>
```

### 2. MessageCountBadge

Small badge component showing unread message counts:
- Auto-refreshes every 30 seconds
- Only shows when count > 0
- Appears in sidebar next to "Messages" link

**Usage:**
```tsx
<MessageCountBadge className="ml-auto" />
```

## Pages Updated

### 1. `/applicants` - Applicants List Page
**New Features:**
- Message icon button for each applicant
- "Message Candidate" button with popup integration
- Only visible to recruiters

### 2. `/applicants/applicant` - Individual Applicant Page  
**New Features:**
- Header with "Message Candidate" button
- Navigation back to applicants list
- Popup chat integration

### 3. `/messages` - Messages Dashboard
**New Features:**
- List all conversations for current user
- Click to open conversation in popup
- Unread indicators
- Different styling for students vs recruiters

### 4. Sidebar Navigation
**New Features:**
- Message count badge on "Messages" link
- Real-time unread count updates

## API Functions (in utils/supabase.js)

### Core Messaging Functions

```javascript
// Send a message
await sendMessage(recipientId, messageText, subject?)

// Get conversation between two users  
await getConversationMessages(otherUserId, limit?)

// Get all conversations for current user
await getUserConversations()

// Mark messages as read
await markMessagesAsRead(messageIds[])

// Get unread count for current user
await getUnreadMessageCount()

// Get user profile by ID
await getUserProfileById(userId)

// Get all student profiles (for recruiters)
await getStudentProfiles()
```

## Usage Workflow

### For Recruiters:

1. **View Candidates**: Go to `/applicants` to see list of student candidates
2. **Message a Student**: Click the message icon or "Message Candidate" button
3. **Send Messages**: Type and send messages in the popup chat window
4. **View All Conversations**: Go to `/messages` to see all ongoing conversations
5. **Manage Messages**: Messages are automatically marked as read when viewed

### For Students:

1. **Receive Messages**: Students receive messages from recruiters
2. **View Messages**: Go to `/messages` to see all received messages
3. **Respond**: Click on any conversation to open chat popup and respond
4. **Notifications**: Unread message count appears in sidebar badge

## Current Limitations & Future Enhancements

### Current Limitations:
- Uses mock student data in applicants page (needs integration with real user profiles)
- No real-time updates (requires manual refresh)
- No file attachments support
- No message search functionality

### Potential Future Enhancements:
- **Real-time updates** using Supabase real-time subscriptions
- **File attachments** for sharing resumes, portfolios
- **Message search** and filtering
- **Push notifications** for new messages
- **Message templates** for recruiters
- **Typing indicators**
- **Message reactions/emoji**
- **Video call integration**

## Security & Privacy

### Row Level Security (RLS)
- Users can only see messages they sent or received
- Users can only send messages as themselves
- Users can only update messages they received (for marking as read)

### Data Protection
- All message data is encrypted in transit
- No messages are cached locally
- User access is verified on every request

## Troubleshooting

### Common Issues:

1. **Messages not loading**
   - Check database permissions and RLS policies
   - Verify user authentication status
   - Check browser console for errors

2. **Message count not updating**
   - Badge refreshes every 30 seconds automatically
   - Page refresh will force update
   - Check if RLS policies allow reading message counts

3. **Cannot send messages**
   - Verify recipient user ID is correct
   - Check if sender has proper authentication
   - Ensure message text is not empty

4. **Popup not opening**
   - Check if recipient ID is valid
   - Verify current user is authenticated
   - Check browser console for JavaScript errors

### Debug Mode:
Enable debug logging by checking browser console for error messages. All messaging functions include comprehensive error logging.

## Testing the System

### Test Scenarios:

1. **As a Recruiter:**
   - Log in with a recruiter account
   - Go to `/applicants`
   - Click message button for any candidate
   - Send a test message
   - Go to `/messages` to see conversation

2. **As a Student:**
   - Log in with a student account
   - Go to `/messages` (should be empty initially)
   - Have a recruiter send you a message
   - Refresh messages page
   - Reply to the conversation

3. **Message Count Badge:**
   - Send messages between accounts
   - Check that unread counts appear correctly
   - Verify counts decrease when messages are read

## Support

For technical support with the messaging system:
1. Check browser console for error messages
2. Verify database setup is complete
3. Ensure proper authentication
4. Check RLS policies in Supabase

The messaging system is designed to be robust and user-friendly while maintaining security and performance standards. 