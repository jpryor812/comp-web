"use client";

import { useState, useEffect, useRef } from 'react';
import { X, Send, MessageCircle, User } from 'lucide-react';
import { 
  sendMessage, 
  getConversationMessages, 
  markMessagesAsRead,
  getUserProfileById 
} from '@/utils/supabase';

interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  message_text: string;
  subject?: string;
  created_at: string;
  is_read: boolean;
  sender?: {
    user_id: string;
    first_name: string;
    last_name: string;
    user_type: string;
  };
  recipient?: {
    user_id: string;
    first_name: string;
    last_name: string;
    user_type: string;
  };
}

interface UserProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  user_type: string;
  email: string;
  username: string;
  company_name?: string;
}

interface MessagingChatPopupProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  currentUserId: string;
  isInline?: boolean;
}

export default function MessagingChatPopup({ 
  isOpen, 
  onClose, 
  recipientId, 
  currentUserId,
  isInline = false
}: MessagingChatPopupProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [recipient, setRecipient] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load recipient profile and messages when popup opens
  useEffect(() => {
    if (isOpen && recipientId) {
      loadRecipientProfile();
      loadMessages();
    }
  }, [isOpen, recipientId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadRecipientProfile = async () => {
    const result = await getUserProfileById(recipientId);
    if (result.success && result.profile) {
      setRecipient(result.profile);
    } else {
      setError('Failed to load recipient profile');
    }
  };

  const loadMessages = async () => {
    setLoading(true);
    setError(null);
    
    const result = await getConversationMessages(recipientId);
    if (result.success && result.messages) {
      setMessages(result.messages);
      
      // Mark unread messages as read
      const unreadMessages = result.messages
        .filter((msg: any) => msg.recipient_id === currentUserId && !msg.is_read)
        .map((msg: any) => msg.id);
      
      if (unreadMessages.length > 0) {
        await markMessagesAsRead(unreadMessages);
      }
    } else {
      setError(result.error || 'Failed to load messages');
    }
    
    setLoading(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;
    
    setSending(true);
    setError(null);
    
    const result = await sendMessage(recipientId, newMessage.trim());
    
    if (result.success) {
      setNewMessage('');
      // Reload messages to show the new one
      await loadMessages();
    } else {
      setError(result.error || 'Failed to send message');
    }
    
    setSending(false);
  };

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // Less than a week
      return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  if (!isOpen) return null;

  if (isInline) {
    return (
      <div className="h-full flex flex-col bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              recipient?.user_type === 'student' ? 'bg-blue-100' : 'bg-emerald-100'
            }`}>
              <User className={`w-4 h-4 ${
                recipient?.user_type === 'student' ? 'text-blue-600' : 'text-emerald-600'
              }`} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {recipient ? `${recipient.first_name} ${recipient.last_name}` : 'Loading...'}
              </h3>
              <p className="text-xs text-gray-500">
                {recipient?.user_type === 'recruiter' 
                  ? `Recruiter${recipient.company_name ? ` (${recipient.company_name})` : ''}`
                  : 'Student'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500">Loading messages...</div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-red-500 text-center">
                <p>{error}</p>
                <button 
                  onClick={loadMessages}
                  className="mt-2 text-sm text-emerald-600 hover:underline"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <MessageCircle className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-sm">No messages yet</p>
              <p className="text-xs text-gray-400">Start a conversation!</p>
            </div>
          ) : (
            <>
              {messages.map((message) => {
                const isFromCurrentUser = message.sender_id === currentUserId;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isFromCurrentUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg text-sm ${
                        isFromCurrentUser
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="break-words">{message.message_text}</p>
                      <p className={`text-xs mt-1 ${
                        isFromCurrentUser ? 'text-emerald-100' : 'text-gray-500'
                      }`}>
                        {formatMessageTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Message Input */}
        <div className="border-t border-gray-200 p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 animated-gradient-bg flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-teal-50">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              recipient?.user_type === 'student' ? 'bg-blue-100' : 'bg-emerald-100'
            }`}>
              <User className={`w-5 h-5 ${
                recipient?.user_type === 'student' ? 'text-blue-600' : 'text-emerald-600'
              }`} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {recipient ? `${recipient.first_name} ${recipient.last_name}` : 'Loading...'}
              </h3>
              <p className="text-sm text-gray-500">
                {recipient?.user_type === 'recruiter' 
                  ? `Recruiter${recipient.company_name ? ` (${recipient.company_name})` : ''}`
                  : 'Student'
                }
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500">Loading messages...</div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-red-500 text-center">
                <p>{error}</p>
                <button 
                  onClick={loadMessages}
                  className="mt-2 text-sm text-emerald-600 hover:underline"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500 text-center">
              <div>
                <MessageCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No messages yet</p>
                <p className="text-sm">Start the conversation!</p>
              </div>
            </div>
          ) : (
            messages.map((message) => {
              const isFromCurrentUser = message.sender_id === currentUserId;
              return (
                <div
                  key={message.id}
                  className={`flex ${isFromCurrentUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      isFromCurrentUser
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.message_text}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isFromCurrentUser ? 'text-emerald-100' : 'text-gray-500'
                      }`}
                    >
                      {formatMessageTime(message.created_at)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || sending}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 transition-colors"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 