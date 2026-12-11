import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance, { getSocketURL } from '../utils/axios';
import { getErrorMessage } from '../utils/getErrorMessage';
import { formatLastSeen } from '../utils/formatters';
import { AppLayout } from '../components/layout';
import {
  Alert,
  Avatar,
  Button,
  EmptyState,
  IconButton,
  PageError,
  PageLoading,
} from '../components/ui';
import io from 'socket.io-client';

const socket = io(getSocketURL());

const formatDayLabel = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const ChatPage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatError, setChatError] = useState('');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('userId');
    if (loggedInUserId) {
      setCurrentUserId(loggedInUserId);
      socket.emit('joinChat', loggedInUserId);
    }

    fetchUserData();
    fetchChatHistory();

    socket.on('receiveMessage', (message) => {
      if (message.sender === userId || message.receiver === userId) {
        setMessages((prevMessages) => [...prevMessages, message]);
        markMessagesAsRead();
      }
    });

    socket.on('messageSent', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    socket.on('messageError', (err) => {
      console.error('Message error:', err);
      setChatError(getErrorMessage(err, 'Failed to send message. Please try again.'));
    });

    return () => {
      socket.off('receiveMessage');
      socket.off('messageSent');
      socket.off('messageError');
    };
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get(`/api/users/profile/${userId}`);

      if (response.data.success) {
        setUser(response.data.data);
      } else {
        setError(response.data.message || 'Failed to load user data');
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError(getErrorMessage(err, 'An error occurred while loading user data'));
    } finally {
      setLoading(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      setChatError('');
      const response = await axiosInstance.get(`/api/messages/${userId}`);

      if (response.data.success) {
        setMessages(response.data.data || []);
        markMessagesAsRead();
      } else {
        setChatError(response.data.message || 'Failed to load chat history.');
      }
    } catch (err) {
      console.error('Error fetching chat history:', err);
      setChatError(getErrorMessage(err, 'Failed to load chat history.'));
    }
  };

  const markMessagesAsRead = async () => {
    try {
      await axiosInstance.put(`/api/messages/${userId}/read`);
    } catch (err) {
      console.error('Error marking messages as read:', err);
    }
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !currentUserId || !user) return;

    setSending(true);
    setChatError('');

    const message = {
      sender: currentUserId,
      receiver: userId,
      content: newMessage,
      timestamp: new Date(),
    };

    socket.emit('sendMessage', message);
    setNewMessage('');
    setSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // On phones Enter inserts a newline; users send with the button.
      if (window.matchMedia('(pointer: coarse)').matches) return;
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return <PageLoading message="Loading conversation…" />;
  }

  if (error || !user) {
    return (
      <PageError
        message={error || 'User not found'}
        onRetry={() => {
          fetchUserData();
          fetchChatHistory();
        }}
      />
    );
  }

  const displayName = user.name || user.username;

  return (
    <AppLayout variant="gradient" fill contentClassName="flex justify-center sm:px-6 sm:py-6">
      <div className="w-full max-w-4xl h-full bg-white sm:rounded-2xl sm:border border-surface-200/80 sm:shadow-elevated flex flex-col overflow-hidden">
        {/* Chat header */}
        <div className="px-3 sm:px-6 py-2.5 sm:py-3.5 border-b border-surface-200/80 bg-white flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <IconButton
              label="Go back"
              variant="ghost"
              onClick={() => navigate(-1)}
              className="text-surface-500 hover:text-surface-900"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </IconButton>
            <Avatar name={displayName} size="md" online={user.online} />
            <div className="min-w-0">
              <h1 className="text-base font-bold text-surface-900 truncate font-display">{displayName}</h1>
              <p className="text-xs text-surface-500 truncate">
                {user.online
                  ? 'Online now'
                  : user.lastSeen
                    ? `Last seen ${formatLastSeen(user.lastSeen)}`
                    : user.profession || 'Travel buddy'}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="xs"
            onClick={() => navigate(`/user-profile/${userId}`)}
            className="flex-shrink-0"
          >
            Profile
          </Button>
        </div>

        {chatError && (
          <Alert variant="error" className="mx-4 mt-3 flex-shrink-0" onClose={() => setChatError('')}>
            {chatError}
          </Alert>
        )}

        {/* Messages area */}
        <div className="flex-1 bg-surface-50/80 p-3 sm:p-6 overflow-y-auto overscroll-contain scrollbar-thin">
          {messages.length > 0 ? (
            <div className="space-y-3">
              {messages.map((msg, index) => {
                const isMine = msg.sender === currentUserId;
                const currentDay = msg.timestamp ? new Date(msg.timestamp).toDateString() : null;
                const prevDay =
                  index > 0 && messages[index - 1].timestamp
                    ? new Date(messages[index - 1].timestamp).toDateString()
                    : null;
                const showDateDivider = currentDay && currentDay !== prevDay;

                return (
                  <React.Fragment key={msg._id || index}>
                    {showDateDivider && (
                      <div className="flex justify-center my-4">
                        <span className="px-3 py-1 rounded-full bg-white border border-surface-200/80 text-[11px] font-semibold text-surface-500 shadow-xs">
                          {formatDayLabel(msg.timestamp)}
                        </span>
                      </div>
                    )}
                    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[82%] sm:max-w-[70%] px-4 py-2.5 rounded-2xl shadow-xs ${
                          isMine
                            ? 'bg-primary-600 text-white rounded-br-sm'
                            : 'bg-white text-surface-800 border border-surface-200/80 rounded-bl-sm'
                        }`}
                      >
                        <p className="text-sm break-words whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        <span
                          className={`text-[10px] block mt-1 text-right ${
                            isMine ? 'text-primary-200' : 'text-surface-400'
                          }`}
                        >
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <EmptyState
                className="py-10"
                icon={
                  <svg className="w-7 h-7 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.6}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                }
                title={`Say hello to ${displayName}`}
                description="Coordinate boarding gates, coach seats, and journey plans right here."
              />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="border-t border-surface-200/80 bg-white p-2.5 sm:p-4 pb-safe-3 sm:pb-4 flex-shrink-0">
          <div className="flex items-end gap-2.5 bg-surface-50 border border-surface-200 rounded-2xl p-2 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10 transition-all">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${displayName}…`}
              rows={1}
              disabled={sending}
              className="flex-1 bg-transparent px-2.5 py-2 text-sm text-surface-900 placeholder-surface-400 focus:outline-none resize-none max-h-28"
            />
            <IconButton
              label="Send message"
              variant="primary"
              size="md"
              loading={sending}
              disabled={!newMessage.trim()}
              onClick={sendMessage}
              className="flex-shrink-0 !rounded-xl !p-3 sm:!p-2.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </IconButton>
          </div>
          <p className="hidden sm:block text-[11px] text-surface-400 mt-1.5 px-1">
            Press <span className="font-mono font-semibold text-surface-500">Enter</span> to send ·{' '}
            <span className="font-mono font-semibold text-surface-500">Shift + Enter</span> for new line
          </p>
        </div>
      </div>
    </AppLayout>
  );
};

export default ChatPage;
