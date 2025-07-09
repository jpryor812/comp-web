"use client";

import { useState, useEffect } from 'react';
import { MessageCircle, User, Clock } from 'lucide-react';
import MessagingChatPopup from '@/components/MessagingChatPopup';
import { getUserConversations, getCurrentUser } from '@/utils/supabase';

interface Conversation {
  id: string;
  sender_id: string;
  recipient_id: string;
  sender_first_name: string;
  sender_last_name: string;
  sender_user_type: string;
  sender_company_name?: string;
  recipient_first_name: string;
  recipient_last_name: string;
  recipient_user_type: string;
  recipient_company_name?: string;
  message_text: string;
  created_at: string;
  is_read: boolean;
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [messagingPopup, setMessagingPopup] = useState({
    isOpen: false,
    recipientId: '',
    recipientName: ''
  });

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadConversations();
    }
  }, [currentUser]);

  const loadCurrentUser = async () => {
    const { user, profile } = await getCurrentUser();
    if (user && profile) {
      setCurrentUser({ user, profile });
    }
  };

  const loadConversations = async () => {
    setLoading(true);
    const result = await getUserConversations();
    
    if (result.success) {
      setConversations(result.conversations || []);
    } else {
      setError(result.error || 'Failed to load conversations');
    }
    
    setLoading(false);
  };

  const openConversation = (conversation: Conversation) => {
    const isFromCurrentUser = conversation.sender_id === currentUser.user.id;
    const otherUserId = isFromCurrentUser ? conversation.recipient_id : conversation.sender_id;
    const otherUserName = isFromCurrentUser 
      ? `${conversation.recipient_first_name} ${conversation.recipient_last_name}`
      : `${conversation.sender_first_name} ${conversation.sender_last_name}`;

    setMessagingPopup({
      isOpen: true,
      recipientId: otherUserId,
      recipientName: otherUserName
    });
  };

  const closeMessaging = () => {
    setMessagingPopup({
      isOpen: false,
      recipientId: '',
      recipientName: ''
    });
    // Reload conversations when closing to update read status
    loadConversations();
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // Less than a week
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const truncateMessage = (text: string, maxLength: number = 60) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-purple-600 border-purple-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-gray-900 font-medium">Loading messages...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={loadConversations}
            className="bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-purple-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Messages</h1>
          <p className="text-gray-600">
            {currentUser?.profile?.user_type === 'recruiter' 
              ? 'Manage your conversations with candidates'
              : 'View messages from recruiters'
            }
          </p>
        </div>

        {/* Conversations List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <MessageCircle className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No messages yet</h3>
              <p className="text-center max-w-sm">
                {currentUser?.profile?.user_type === 'recruiter' 
                  ? 'Start reaching out to candidates to build your talent pipeline.'
                  : 'Recruiters will contact you here about opportunities.'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {conversations.map((conversation) => {
                const isFromCurrentUser = conversation.sender_id === currentUser.user.id;
                const otherUserName = isFromCurrentUser 
                  ? `${conversation.recipient_first_name} ${conversation.recipient_last_name}`
                  : `${conversation.sender_first_name} ${conversation.sender_last_name}`;
                const otherUserType = isFromCurrentUser 
                  ? conversation.recipient_user_type
                  : conversation.sender_user_type;
                const otherUserCompany = isFromCurrentUser 
                  ? conversation.recipient_company_name
                  : conversation.sender_company_name;
                
                // Show as unread if current user is recipient and message is unread
                const isUnread = !isFromCurrentUser && !conversation.is_read;

                return (
                  <div
                    key={conversation.id}
                    onClick={() => openConversation(conversation)}
                    className="flex items-center p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    {/* Avatar */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
                      otherUserType === 'student' ? 'bg-blue-100' : 'bg-emerald-100'
                    }`}>
                      <User className={`w-6 h-6 ${
                        otherUserType === 'student' ? 'text-blue-600' : 'text-emerald-600'
                      }`} />
                    </div>

                    {/* Conversation Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`text-sm font-medium ${isUnread ? 'text-gray-900' : 'text-gray-700'}`}>
                          {otherUserName}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(conversation.created_at)}
                          </span>
                          {isUnread && (
                            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                          )}
                        </div>
                      </div>
                      <p className={`text-sm ${isUnread ? 'text-gray-900' : 'text-gray-500'} truncate`}>
                        {isFromCurrentUser ? 'You: ' : ''}
                        {truncateMessage(conversation.message_text)}
                      </p>
                      <span className={`text-xs ${
                        otherUserType === 'student' ? 'text-blue-600' : 'text-emerald-600'
                      } capitalize`}>
                        {otherUserType === 'recruiter' 
                          ? `Recruiter${otherUserCompany ? ` (${otherUserCompany})` : ''}`
                          : otherUserType
                        }
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Messaging Popup */}
      {currentUser && (
        <MessagingChatPopup
          isOpen={messagingPopup.isOpen}
          onClose={closeMessaging}
          recipientId={messagingPopup.recipientId}
          currentUserId={currentUser.user.id}
        />
      )}
    </div>
  );
} 