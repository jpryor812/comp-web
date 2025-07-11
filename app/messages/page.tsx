"use client";

import { useState, useEffect } from 'react';
import { MessageCircle, User, Clock, X } from 'lucide-react';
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

interface SelectedConversation {
  userId: string;
  userName: string;
  userType: string;
  company?: string;
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedConversation, setSelectedConversation] = useState<SelectedConversation | null>(null);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadConversations();
    }
  }, [currentUser]);

  // Open most recent conversation by default
  useEffect(() => {
    if (conversations.length > 0 && !selectedConversation) {
      const mostRecent = conversations[0];
      const isFromCurrentUser = mostRecent.sender_id === currentUser.user.id;
      const otherUserId = isFromCurrentUser ? mostRecent.recipient_id : mostRecent.sender_id;
      const otherUserName = isFromCurrentUser 
        ? `${mostRecent.recipient_first_name} ${mostRecent.recipient_last_name}`
        : `${mostRecent.sender_first_name} ${mostRecent.sender_last_name}`;
      const otherUserType = isFromCurrentUser 
        ? mostRecent.recipient_user_type
        : mostRecent.sender_user_type;
      const otherUserCompany = isFromCurrentUser 
        ? mostRecent.recipient_company_name
        : mostRecent.sender_company_name;
      setSelectedConversation({
        userId: otherUserId,
        userName: otherUserName,
        userType: otherUserType,
        company: otherUserCompany
      });
    }
  }, [conversations, selectedConversation, currentUser]);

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
    const otherUserType = isFromCurrentUser 
      ? conversation.recipient_user_type
      : conversation.sender_user_type;
    const otherUserCompany = isFromCurrentUser 
      ? conversation.recipient_company_name
      : conversation.sender_company_name;

    setSelectedConversation({
      userId: otherUserId,
      userName: otherUserName,
      userType: otherUserType,
      company: otherUserCompany
    });
  };

  const closeConversation = () => {
    setSelectedConversation(null);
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

  const truncateMessage = (text: string, maxLength: number = 50) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-purple-600 border-purple-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-gray-900 font-medium">Loading messages...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto py-4 px-4">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Messages</h1>
          <p className="text-gray-600">
            {currentUser?.profile?.user_type === 'recruiter' 
              ? 'Manage your conversations with candidates'
              : 'View messages from recruiters'
            }
          </p>
        </div>

        {/* Main Content - Side by Side Layout */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="flex h-[calc(100vh-200px)]">
            {/* Left Side - Conversations List */}
            <div className={`${selectedConversation ? 'w-[40%]' : 'w-full'} border-r border-gray-200 flex flex-col`}>
              {/* Conversations Header */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="font-semibold text-gray-900">Conversations</h2>
              </div>

              {/* Conversations List */}
              <div className="flex-1 overflow-y-auto">
                {conversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-gray-500">
                    <MessageCircle className="w-16 h-16 text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No messages yet</h3>
                    <p className="text-center text-sm">
                      {currentUser?.profile?.user_type === 'recruiter' 
                        ? 'Start reaching out to candidates to build your talent pipeline.'
                        : 'Recruiters will contact you here about opportunities.'
                      }
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {conversations.map((conversation) => {
                      const isFromCurrentUser = conversation.sender_id === currentUser.user.id;
                      const otherUserId = isFromCurrentUser ? conversation.recipient_id : conversation.sender_id;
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
                      const isSelected = selectedConversation?.userId === otherUserId;

                      return (
                        <div
                          key={conversation.id}
                          onClick={() => openConversation(conversation)}
                          className={`flex items-center p-4 cursor-pointer transition-colors ${
                            isSelected 
                              ? 'bg-purple-50 border-r-2 border-purple-500' 
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          {/* Avatar */}
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 flex-shrink-0 ${
                            otherUserType === 'student' ? 'bg-blue-100' : 'bg-emerald-100'
                          }`}>
                            <User className={`w-5 h-5 ${
                              otherUserType === 'student' ? 'text-blue-600' : 'text-emerald-600'
                            }`} />
                          </div>

                          {/* Conversation Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h3 className={`text-sm font-medium truncate ${isUnread ? 'text-gray-900' : 'text-gray-700'}`}>
                                {otherUserName}
                              </h3>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className="text-xs text-gray-500">
                                  {formatTime(conversation.created_at)}
                                </span>
                                {isUnread && (
                                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                )}
                              </div>
                            </div>
                            <p className={`text-xs ${isUnread ? 'text-gray-700' : 'text-gray-500'} truncate`}>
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

            {/* Right Side - Chat Interface */}
            {selectedConversation ? (
              <div className="w-[60%] flex flex-col">
                {/* Chat Content Only (no header) */}
                <div className="flex-1 relative">
                  {currentUser && (
                    <MessagingChatPopup
                      isOpen={true}
                      onClose={closeConversation}
                      recipientId={selectedConversation.userId}
                      currentUserId={currentUser.user.id}
                      isInline={true}
                    />
                  )}
                </div>
              </div>
            ) : (
              /* No Conversation Selected */
              <div className="w-[60%] flex items-center justify-center bg-gray-50">
                <div className="text-center text-gray-500">
                  <MessageCircle className="w-16 h-16 text-gray-300 mb-4 mx-auto" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a conversation</h3>
                  <p className="text-sm">Choose a conversation from the list to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 