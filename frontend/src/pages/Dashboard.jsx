import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axios';
import { getErrorMessage } from '../utils/getErrorMessage';
import { formatLastSeen, formatDate } from '../utils/formatters';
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
  Modal,
  PageError,
  PageLoading,
  Spinner,
  Textarea,
} from '../components/ui';

const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [friendRequests, setFriendRequests] = useState({ incoming: [], outgoing: [] });
  const [requestsError, setRequestsError] = useState('');
  const [friends, setFriends] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(false);
  const [friendsError, setFriendsError] = useState('');
  const [busyRequestId, setBusyRequestId] = useState(null);
  const [removingFriendId, setRemovingFriendId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Modals
  const [friendToRemove, setFriendToRemove] = useState(null);
  const [clearingTrip, setClearingTrip] = useState(false);
  const [confirmClearTrip, setConfirmClearTrip] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [editError, setEditError] = useState('');
  const [editForm, setEditForm] = useState({
    name: '',
    age: '',
    profession: '',
    bio: '',
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
    fetchFriendRequests();
    fetchFriends();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axiosInstance.get('/api/users/me');

      if (response.data.success) {
        setUserData(response.data.user);
      } else {
        setError(response.data.message || 'Failed to fetch user data. Please try again.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch user data. Please try again.'));
      console.error('Error fetching user data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFriendRequests = async () => {
    try {
      setRequestsError('');
      const response = await axiosInstance.get('/api/friends/requests');

      if (response.data.success) {
        setFriendRequests({
          incoming: response.data.data.incoming || [],
          outgoing: response.data.data.outgoing || [],
        });
      } else {
        setRequestsError(response.data.message || 'Failed to load friend requests.');
      }
    } catch (err) {
      console.error('Error fetching friend requests:', err);
      setRequestsError(getErrorMessage(err, 'Failed to load friend requests.'));
    }
  };

  const fetchFriends = async () => {
    try {
      setLoadingFriends(true);
      setFriendsError('');
      const response = await axiosInstance.get('/api/users/friends');

      if (response.data.success) {
        setFriends(response.data.data || []);
      } else {
        setFriendsError(response.data.message || 'Failed to load friends.');
      }
    } catch (err) {
      console.error('Error fetching friends:', err);
      setFriendsError(getErrorMessage(err, 'Failed to load friends.'));
    } finally {
      setLoadingFriends(false);
    }
  };

  const openEditProfile = () => {
    if (!userData) return;
    setEditForm({
      name: userData.name || '',
      age: userData.age || '',
      profession: userData.profession || '',
      bio: userData.bio || '',
    });
    setEditError('');
    setEditOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setEditError('');

    if (!editForm.name || !editForm.age || !editForm.profession || !editForm.bio) {
      setEditError('All profile fields are required.');
      return;
    }
    const ageNum = Number(editForm.age);
    if (isNaN(ageNum) || ageNum <= 0) {
      setEditError('Please enter a valid age.');
      return;
    }

    setSavingProfile(true);
    try {
      const response = await axiosInstance.put('/api/users/profile', {
        name: editForm.name,
        age: ageNum,
        profession: editForm.profession,
        bio: editForm.bio,
        profileCompleted: true,
      });

      if (response.data.success) {
        setUserData((prev) => ({
          ...prev,
          name: editForm.name,
          age: ageNum,
          profession: editForm.profession,
          bio: editForm.bio,
        }));
        setEditOpen(false);
        setActionSuccess('Profile updated successfully.');
      } else {
        setEditError(response.data.message || 'Failed to update profile.');
      }
    } catch (err) {
      setEditError(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleClearTravelStatus = async () => {
    setClearingTrip(true);
    setActionError('');
    setActionSuccess('');
    try {
      const response = await axiosInstance.put('/api/users/travel-status', {
        boardingStation: '',
        destinationStation: '',
        travelDate: null,
        trainNumber: '',
        preferredClass: '',
        isActive: false,
      });

      if (response.data.success) {
        setUserData((prev) => ({
          ...prev,
          travelStatus: response.data.travelStatus || { isActive: false },
        }));
        setConfirmClearTrip(false);
        setActionSuccess('Travel listing cleared.');
      } else {
        setActionError(response.data.message || 'Failed to clear travel listing.');
      }
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to clear travel listing.'));
    } finally {
      setClearingTrip(false);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    setBusyRequestId(requestId);
    setActionError('');
    setActionSuccess('');
    try {
      const response = await axiosInstance.post('/api/friends/respond', {
        requestId,
        status: 'accepted',
      });

      if (response.data.success) {
        fetchFriendRequests();
        fetchFriends();
        setActionSuccess('Friend request accepted!');
      } else {
        setActionError(response.data.message || 'Failed to accept friend request.');
      }
    } catch (err) {
      console.error('Error accepting friend request:', err);
      setActionError(getErrorMessage(err, 'Failed to accept friend request.'));
    } finally {
      setBusyRequestId(null);
    }
  };

  const handleRejectRequest = async (requestId) => {
    setBusyRequestId(requestId);
    setActionError('');
    setActionSuccess('');
    try {
      const response = await axiosInstance.post('/api/friends/respond', {
        requestId,
        status: 'rejected',
      });

      if (response.data.success) {
        fetchFriendRequests();
      } else {
        setActionError(response.data.message || 'Failed to reject friend request.');
      }
    } catch (err) {
      console.error('Error rejecting friend request:', err);
      setActionError(getErrorMessage(err, 'Failed to reject friend request.'));
    } finally {
      setBusyRequestId(null);
    }
  };

  const handleCancelRequest = async (requestId) => {
    setBusyRequestId(requestId);
    setActionError('');
    setActionSuccess('');
    try {
      const response = await axiosInstance.post('/api/friends/cancel', {
        requestId,
      });

      if (response.data.success) {
        fetchFriendRequests();
      } else {
        setActionError(response.data.message || 'Failed to cancel friend request.');
      }
    } catch (err) {
      console.error('Error cancelling friend request:', err);
      setActionError(getErrorMessage(err, 'Failed to cancel friend request.'));
    } finally {
      setBusyRequestId(null);
    }
  };

  const handleRemoveFriend = async () => {
    if (!friendToRemove) return;

    setRemovingFriendId(friendToRemove.id);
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
      setRemovingFriendId(null);
    }
  };

  const viewUserProfile = (userId) => {
    navigate(`/user-profile/${userId}`);
  };

  if (loading) {
    return <PageLoading message="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <PageError
        message={error}
        onRetry={() => {
          fetchUserData();
          fetchFriendRequests();
          fetchFriends();
        }}
      />
    );
  }

  if (!userData) {
    return (
      <AppLayout variant="gradient" width="5xl">
        <EmptyState
          title="No user data found"
          description="We could not load your profile details."
          action={
            <Button size="sm" onClick={fetchUserData}>
              Try again
            </Button>
          }
        />
      </AppLayout>
    );
  }

  const displayName = userData.name || userData.username;
  const totalPending = friendRequests.incoming.length + friendRequests.outgoing.length;

  return (
    <AppLayout variant="gradient" width="6xl">
      {/* Feedback Alerts */}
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

      {/* Profile Hero Banner */}
      <Card padding={false} className="overflow-hidden mb-6">
        <div className="h-24 sm:h-28 bg-gradient-to-r from-surface-900 via-primary-900 to-indigo-900 relative">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59,93,251,0.5), transparent 55%), radial-gradient(circle at 80% 50%, rgba(16,185,129,0.35), transparent 50%)',
            }}
          />
        </div>
        <div className="px-5 sm:px-7 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Avatar name={displayName} size="2xl" online={userData.online} className="ring-4 ring-white rounded-full" />
              <div className="pb-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-extrabold text-surface-900 font-display">{displayName}</h1>
                  {userData.profession && (
                    <Badge variant="primary" size="md">{userData.profession}</Badge>
                  )}
                </div>
                <p className="text-xs text-surface-500 mt-0.5 font-mono">@{userData.username} · {userData.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full sm:w-auto">
              <Button variant="outline" size="sm" onClick={openEditProfile} className="w-full sm:w-auto">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Profile
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/search')} className="w-full sm:w-auto">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Find Trains
              </Button>
            </div>
          </div>

          {userData.bio && (
            <p className="text-sm text-surface-600 mt-4 leading-relaxed max-w-2xl">{userData.bio}</p>
          )}

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-surface-100">
            <div className="bg-surface-50 rounded-xl px-3.5 py-2.5 border border-surface-100">
              <p className="text-[11px] font-medium text-surface-500 uppercase tracking-wider">Friends</p>
              <p className="text-lg font-extrabold text-surface-900 font-display mt-0.5">{friends.length}</p>
            </div>
            <div className="bg-surface-50 rounded-xl px-3.5 py-2.5 border border-surface-100">
              <p className="text-[11px] font-medium text-surface-500 uppercase tracking-wider">Requests</p>
              <p className="text-lg font-extrabold text-surface-900 font-display mt-0.5">{totalPending}</p>
            </div>
            <div className="bg-surface-50 rounded-xl px-3.5 py-2.5 border border-surface-100">
              <p className="text-[11px] font-medium text-surface-500 uppercase tracking-wider">Trip Status</p>
              <p className={`text-sm font-bold mt-1 flex items-center gap-1.5 ${userData.travelStatus?.isActive ? 'text-accent-700' : 'text-surface-500'}`}>
                <span className={`w-2 h-2 rounded-full ${userData.travelStatus?.isActive ? 'bg-accent-500 animate-pulse' : 'bg-surface-300'}`} />
                {userData.travelStatus?.isActive ? 'Active' : 'Not listed'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Travel Status Ticket Card */}
          <Card padding={false} className="overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-surface-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h2 className="text-base font-bold text-surface-900 font-display">Current Travel Status</h2>
              </div>
              <Badge variant={userData.travelStatus?.isActive ? 'accent' : 'neutral'} dot>
                {userData.travelStatus?.isActive ? 'Active Listing' : 'Inactive'}
              </Badge>
            </div>

            <div className="p-5 sm:p-6">
              {userData.travelStatus?.isActive ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-primary-50/70 via-white to-accent-50/40 rounded-xl p-4 border border-primary-100">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-primary-100/80">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded bg-primary-600 text-white text-xs font-mono font-bold">
                          #{userData.travelStatus.trainNumber}
                        </span>
                        {userData.travelStatus.trainName && (
                          <span className="text-sm font-bold text-surface-900 truncate">
                            {userData.travelStatus.trainName}
                          </span>
                        )}
                      </div>
                      {userData.travelStatus.preferredClass && (
                        <Badge variant="primary" size="md" className="font-mono">
                          Class {userData.travelStatus.preferredClass}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-bold font-mono text-surface-900">
                          {userData.travelStatus.boardingStation}
                        </p>
                        {userData.travelStatus.boardingStationName && (
                          <p className="text-xs text-surface-500 truncate">{userData.travelStatus.boardingStationName}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 px-2 flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-primary-500" />
                        <div className="w-12 sm:w-20 h-px bg-gradient-to-r from-primary-400 to-accent-500" />
                        <svg className="w-3.5 h-3.5 text-accent-600 -ml-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>

                      <div className="flex-1 min-w-0 text-right">
                        <p className="text-base font-bold font-mono text-surface-900">
                          {userData.travelStatus.destinationStation}
                        </p>
                        {userData.travelStatus.destinationStationName && (
                          <p className="text-xs text-surface-500 truncate">{userData.travelStatus.destinationStationName}</p>
                        )}
                      </div>
                    </div>

                    {userData.travelStatus.travelDate && (
                      <div className="mt-3 pt-2.5 border-t border-primary-100/80 flex items-center justify-between text-xs text-surface-600">
                        <span>Journey Date</span>
                        <span className="font-semibold text-primary-700">
                          {formatDate(userData.travelStatus.travelDate)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-surface-500">
                      Other travelers searching this route can see your listing and invite you.
                    </p>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => setConfirmClearTrip(true)}
                      className="w-full sm:w-auto !text-red-600 !border-red-200 hover:!bg-red-50 flex-shrink-0"
                    >
                      Unlist Trip
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 rounded-2xl bg-surface-100 text-surface-400 flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 17l-2.5 3M16 17l2.5 3M7 4h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-bold text-surface-900 font-display">No active journey listed</h3>
                  <p className="text-xs text-surface-500 mt-1 max-w-xs mx-auto mb-4">
                    Search for your upcoming train and select a coach class to appear in buddy matches.
                  </p>
                  <Button size="sm" variant="primary" onClick={() => navigate('/search')}>
                    Search Trains
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Friends List */}
          <Card padding={false} className="overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-surface-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-accent-50 text-accent-600 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h2 className="text-base font-bold text-surface-900 font-display">My Friends</h2>
                {friends.length > 0 && (
                  <Badge variant="accent" size="sm">{friends.length}</Badge>
                )}
              </div>
              {friends.length > 0 && (
                <Button size="xs" variant="ghost" onClick={() => navigate('/friends')}>
                  View All →
                </Button>
              )}
            </div>

            <div className="p-5 sm:p-6">
              {loadingFriends ? (
                <div className="flex flex-col items-center py-8 gap-2">
                  <Spinner size="md" />
                  <p className="text-xs text-surface-500">Loading friends…</p>
                </div>
              ) : friendsError ? (
                <Alert variant="error">
                  <div className="flex items-center justify-between gap-3">
                    <span>{friendsError}</span>
                    <Button size="xs" variant="outline" onClick={fetchFriends}>
                      Retry
                    </Button>
                  </div>
                </Alert>
              ) : friends.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {friends.map((friend) => {
                    const friendName = friend.name || friend.username;
                    return (
                      <div
                        key={friend._id}
                        onClick={() => viewUserProfile(friend._id)}
                        className="bg-surface-50 hover:bg-white border border-surface-100 hover:border-surface-200 hover:shadow-sm p-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={friendName} size="md" online={friend.online} />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-surface-900 truncate">{friendName}</p>
                            {friend.profession && (
                              <p className="text-xs text-surface-500 truncate">{friend.profession}</p>
                            )}
                            <p className="text-[11px] text-surface-400 mt-0.5">
                              {friend.online ? 'Online now' : formatLastSeen(friend.lastSeen)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="xs"
                            variant="accent"
                            onClick={() => navigate(`/chat/${friend._id}`)}
                          >
                            Chat
                          </Button>
                          <button
                            type="button"
                            aria-label={`Remove ${friendName}`}
                            title="Remove friend"
                            disabled={removingFriendId === friend._id}
                            onClick={() => setFriendToRemove({ id: friend._id, name: friendName })}
                            className="p-2.5 sm:p-1.5 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  className="py-8"
                  icon={
                    <svg className="w-7 h-7 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  }
                  title="No friends yet"
                  description="Find travel buddies on your train route to start connecting."
                  action={
                    <Button size="sm" onClick={() => navigate('/search')}>
                      Find Travel Buddies
                    </Button>
                  }
                />
              )}
            </div>
          </Card>
        </div>

        {/* Right column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Friend Requests */}
          <Card padding={false} className="overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-surface-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <h2 className="text-base font-bold text-surface-900 font-display">Friend Requests</h2>
              </div>
              {friendRequests.incoming.length > 0 && (
                <Badge variant="danger" size="sm">{friendRequests.incoming.length} new</Badge>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {requestsError ? (
                <Alert variant="error">
                  <div className="flex items-center justify-between gap-3">
                    <span>{requestsError}</span>
                    <Button size="xs" variant="outline" onClick={fetchFriendRequests}>
                      Retry
                    </Button>
                  </div>
                </Alert>
              ) : (
                <>
                  {/* Incoming */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-surface-400 mb-2.5 flex items-center gap-2">
                      Incoming
                      {friendRequests.incoming.length > 0 && (
                        <span className="text-surface-700 font-mono">({friendRequests.incoming.length})</span>
                      )}
                    </h3>

                    {friendRequests.incoming.length > 0 ? (
                      <div className="space-y-2.5">
                        {friendRequests.incoming.map((request) => (
                          <div
                            key={request._id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-surface-50 border border-surface-100 rounded-xl"
                          >
                            <div
                              className="flex items-center gap-2.5 cursor-pointer min-w-0"
                              onClick={() => viewUserProfile(request.sender._id)}
                            >
                              <Avatar name={request.sender.name || request.sender.username} size="sm" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-surface-900 truncate">
                                  {request.sender.name || request.sender.username}
                                </p>
                                {request.sender.profession && (
                                  <p className="text-xs text-surface-500 truncate">{request.sender.profession}</p>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-1.5 flex-shrink-0">
                              <Button
                                size="xs"
                                variant="accent"
                                loading={busyRequestId === request._id}
                                disabled={busyRequestId === request._id}
                                onClick={() => handleAcceptRequest(request._id)}
                                className="w-full sm:w-auto"
                              >
                                Accept
                              </Button>
                              <Button
                                size="xs"
                                variant="outline"
                                disabled={busyRequestId === request._id}
                                onClick={() => handleRejectRequest(request._id)}
                                className="w-full sm:w-auto !text-red-600 hover:!bg-red-50"
                              >
                                Decline
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-surface-400 py-2">No incoming requests</p>
                    )}
                  </div>

                  {/* Outgoing */}
                  <div className="pt-4 border-t border-surface-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-surface-400 mb-2.5 flex items-center gap-2">
                      Sent
                      {friendRequests.outgoing.length > 0 && (
                        <span className="text-surface-700 font-mono">({friendRequests.outgoing.length})</span>
                      )}
                    </h3>

                    {friendRequests.outgoing.length > 0 ? (
                      <div className="space-y-2.5">
                        {friendRequests.outgoing.map((request) => (
                          <div
                            key={request._id}
                            className="flex items-center justify-between gap-2 p-3 bg-surface-50 border border-surface-100 rounded-xl"
                          >
                            <div
                              className="flex items-center gap-2.5 cursor-pointer min-w-0"
                              onClick={() => viewUserProfile(request.receiver._id)}
                            >
                              <Avatar name={request.receiver.name || request.receiver.username} size="sm" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-surface-900 truncate">
                                  {request.receiver.name || request.receiver.username}
                                </p>
                                <p className="text-[11px] text-surface-400 capitalize">{request.status}</p>
                              </div>
                            </div>
                            {request.status === 'pending' && (
                              <Button
                                size="xs"
                                variant="ghost"
                                loading={busyRequestId === request._id}
                                disabled={busyRequestId === request._id}
                                onClick={() => handleCancelRequest(request._id)}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-surface-400 py-2">No sent requests</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Account Details */}
          <Card padding={false} className="overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-surface-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-surface-900 font-display">Personal Details</h2>
              <button
                type="button"
                onClick={openEditProfile}
                className="text-xs font-semibold text-primary-600 hover:text-primary-700"
              >
                Edit
              </button>
            </div>
            <div className="p-5 sm:p-6 grid grid-cols-2 gap-3">
              {[
                { label: 'Full Name', value: userData.name },
                { label: 'Age', value: userData.age },
                { label: 'Profession', value: userData.profession },
                { label: 'Username', value: `@${userData.username}` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-surface-50 rounded-xl p-3 border border-surface-100">
                  <p className="text-[11px] font-medium text-surface-400 uppercase tracking-wider mb-0.5">{label}</p>
                  <p className="text-sm font-semibold text-surface-900 truncate">{value || 'Not set'}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
        description="Update your personal details visible to fellow travelers"
      >
        {editError && (
          <Alert variant="error" className="mb-4" onClose={() => setEditError('')}>
            {editError}
          </Alert>
        )}
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              id="edit-name"
              label="Full name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              containerClassName="sm:col-span-2"
              required
            />
            <Input
              id="edit-age"
              type="number"
              inputMode="numeric"
              label="Age"
              min="1"
              value={editForm.age}
              onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
              required
            />
          </div>
          <Input
            id="edit-profession"
            label="Profession"
            value={editForm.profession}
            onChange={(e) => setEditForm({ ...editForm, profession: e.target.value })}
            required
          />
          <Textarea
            id="edit-bio"
            label="Bio"
            rows={3}
            maxLength={200}
            value={editForm.bio}
            onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            hint={`${editForm.bio.length}/200 characters`}
            className="resize-none"
            required
          />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)} disabled={savingProfile} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={savingProfile} className="w-full sm:w-auto">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Remove Friend */}
      <ConfirmModal
        open={!!friendToRemove}
        onClose={() => setFriendToRemove(null)}
        onConfirm={handleRemoveFriend}
        loading={!!removingFriendId}
        title="Remove friend?"
        description={`Are you sure you want to remove ${friendToRemove?.name} from your friends?`}
        confirmLabel="Remove"
      />

      {/* Confirm Clear Trip */}
      <ConfirmModal
        open={confirmClearTrip}
        onClose={() => setConfirmClearTrip(false)}
        onConfirm={handleClearTravelStatus}
        loading={clearingTrip}
        title="Unlist your active trip?"
        description="You will no longer appear in travel buddy search results for this train until you list a new journey."
        confirmLabel="Unlist Trip"
      />
    </AppLayout>
  );
};

export default Dashboard;
