import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axios';
import { getErrorMessage } from '../utils/getErrorMessage';
import { formatLastSeen } from '../utils/formatters';
import { AppLayout } from '../components/layout';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  Input,
  PageError,
  PageLoading,
} from '../components/ui';

const FriendsPage = () => {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'online'
  const [removingFriend, setRemovingFriend] = useState(null);
  const [friendToRemove, setFriendToRemove] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axiosInstance.get('/api/users/friends');

      if (response.data.success) {
        setFriends(response.data.data || []);
      } else {
        setError(response.data.message || 'Failed to load friends.');
      }
    } catch (err) {
      console.error('Error fetching friends:', err);
      setError(getErrorMessage(err, 'Failed to load friends.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    if (!friendToRemove) return;

    setRemovingFriend(friendToRemove.id);
    setActionError('');
    setActionSuccess('');

    try {
      const response = await axiosInstance.delete('/api/friends/remove', {
        data: { friendId: friendToRemove.id },
      });

      if (response.data.success) {
        setFriends(friends.filter((friend) => friend._id !== friendToRemove.id));
        setActionSuccess(`${friendToRemove.name} was removed from your friends.`);
        setFriendToRemove(null);
      } else {
        setActionError(response.data.message || 'Failed to remove friend. Please try again.');
      }
    } catch (err) {
      console.error('Error removing friend:', err);
      setActionError(getErrorMessage(err, 'An error occurred while removing friend. Please try again.'));
    } finally {
      setRemovingFriend(null);
    }
  };

  const onlineCount = friends.filter((f) => f.online).length;

  const filteredFriends = friends.filter((friend) => {
    const matchesFilter = filterMode === 'all' || friend.online;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      (friend.name && friend.name.toLowerCase().includes(term)) ||
      (friend.username && friend.username.toLowerCase().includes(term)) ||
      (friend.profession && friend.profession.toLowerCase().includes(term));
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return <PageLoading message="Loading friends…" />;
  }

  if (error) {
    return <PageError message={error} onRetry={fetchFriends} />;
  }

  return (
    <AppLayout variant="gradient" width="6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl md:text-3xl font-extrabold text-surface-900 font-display">My Friends</h1>
            <Badge variant="primary" size="md">{friends.length}</Badge>
          </div>
          <p className="text-sm text-surface-500 mt-1">
            Connect, view travel plans, and message your rail companions
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')} className="w-full sm:w-auto">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/search')} className="w-full sm:w-auto">
            Find Buddies
          </Button>
        </div>
      </div>

      {actionError && (
        <Alert variant="error" className="mb-5" onClose={() => setActionError('')}>
          {actionError}
        </Alert>
      )}
      {actionSuccess && (
        <Alert variant="success" className="mb-5" onClose={() => setActionSuccess('')}>
          {actionSuccess}
        </Alert>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            placeholder="Search by name, username, or profession..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="!pl-10 !pr-10"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 rounded-lg text-surface-400 hover:text-surface-700"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:inline-flex p-1 bg-white border border-surface-200/80 rounded-xl shadow-xs w-full sm:w-auto sm:self-start">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-all text-center ${
              filterMode === 'all'
                ? 'bg-primary-50 text-primary-700 ring-1 ring-primary-200'
                : 'text-surface-500 hover:text-surface-800'
            }`}
          >
            All ({friends.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('online')}
            className={`px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              filterMode === 'online'
                ? 'bg-accent-50 text-accent-700 ring-1 ring-accent-200'
                : 'text-surface-500 hover:text-surface-800'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent-500" />
            Online ({onlineCount})
          </button>
        </div>
      </div>

      {/* Friends Grid */}
      {filteredFriends.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFriends.map((friend) => {
            const friendName = friend.name || friend.username;
            return (
              <Card
                key={friend._id}
                hover
                padding={false}
                className="p-5 flex flex-col justify-between"
              >
                <div
                  className="cursor-pointer mb-4"
                  onClick={() => navigate(`/user-profile/${friend._id}`)}
                >
                  <div className="flex items-start gap-3.5">
                    <Avatar name={friendName} size="lg" online={friend.online} />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-base text-surface-900 truncate font-display">
                        {friendName}
                      </h3>
                      {friend.profession && (
                        <p className="text-xs font-medium text-surface-500 mt-0.5 truncate">{friend.profession}</p>
                      )}
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${friend.online ? 'bg-accent-500' : 'bg-surface-300'}`} />
                        <span className={`text-[11px] font-medium ${friend.online ? 'text-accent-700' : 'text-surface-400'}`}>
                          {friend.online ? 'Online now' : `Seen ${formatLastSeen(friend.lastSeen)}`}
                        </span>
                      </div>
                    </div>
                  </div>
                  {friend.bio && (
                    <p className="text-xs text-surface-600 line-clamp-2 mt-3 leading-relaxed">
                      {friend.bio}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3.5 border-t border-surface-100">
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => navigate(`/chat/${friend._id}`)}
                    className="flex-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    Message
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/user-profile/${friend._id}`)}
                  >
                    Profile
                  </Button>
                  <button
                    type="button"
                    aria-label={`Remove ${friendName}`}
                    title="Remove friend"
                    disabled={removingFriend === friend._id}
                    onClick={() => setFriendToRemove({ id: friend._id, name: friendName })}
                    className="p-2.5 sm:p-2 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : searchTerm || filterMode === 'online' ? (
        <Card>
          <EmptyState
            icon={
              <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
            title="No matching friends"
            description={
              searchTerm
                ? `No friends match "${searchTerm}".`
                : 'None of your friends are currently online.'
            }
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setFilterMode('all');
                }}
              >
                Reset filters
              </Button>
            }
          />
        </Card>
      ) : (
        <Card>
          <EmptyState
            icon={
              <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
            title="No friends yet"
            description="Search for trains and send buddy requests to start building your travel network!"
            action={
              <Button size="sm" onClick={() => navigate('/search')}>
                Find Travel Buddies
              </Button>
            }
          />
        </Card>
      )}

      <ConfirmModal
        open={!!friendToRemove}
        onClose={() => setFriendToRemove(null)}
        onConfirm={handleRemoveFriend}
        loading={!!removingFriend}
        title="Remove friend?"
        description={`Are you sure you want to remove ${friendToRemove?.name} from your friends?`}
        confirmLabel="Remove"
      />
    </AppLayout>
  );
};

export default FriendsPage;
