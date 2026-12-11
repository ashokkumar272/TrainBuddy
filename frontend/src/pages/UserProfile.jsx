import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axios';
import { getErrorMessage } from '../utils/getErrorMessage';
import { formatLastSeen } from '../utils/formatters';
import { AppLayout } from '../components/layout';
import { Alert, Avatar, Badge, Button, Card, ConfirmModal, PageError, PageLoading } from '../components/ui';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requestStatus, setRequestStatus] = useState(null);
  const [requestId, setRequestId] = useState(null);
  const [processingRequest, setProcessingRequest] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  useEffect(() => {
    fetchUserProfile();
    checkFriendRequestStatus();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axiosInstance.get(`/api/users/profile/${userId}`);

      if (response.data.success) {
        setUser(response.data.data);
      } else {
        setError(response.data.message || 'Failed to load user profile');
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError(getErrorMessage(err, 'An error occurred while loading the profile'));
    } finally {
      setLoading(false);
    }
  };

  const checkFriendRequestStatus = async () => {
    try {
      const meResponse = await axiosInstance.get('/api/users/me');

      if (meResponse.data.success && meResponse.data.user.friends) {
        const friends = meResponse.data.user.friends;
        const isFriend = friends.some(
          (friendId) =>
            friendId.toString() === userId.toString() || friendId === userId
        );

        if (isFriend) {
          setRequestStatus('friends');
          return;
        }
      }

      const response = await axiosInstance.get('/api/friends/requests');

      if (response.data.success) {
        const outgoingRequest = response.data.data.outgoing.find(
          (req) => req.receiver._id === userId
        );

        if (outgoingRequest) {
          if (outgoingRequest.status === 'accepted') {
            setRequestStatus('friends');
          } else {
            setRequestStatus('outgoing');
            setRequestId(outgoingRequest._id);
          }
          return;
        }

        const incomingRequest = response.data.data.incoming.find(
          (req) => req.sender._id === userId
        );

        if (incomingRequest) {
          if (incomingRequest.status === 'accepted') {
            setRequestStatus('friends');
          } else {
            setRequestStatus('incoming');
            setRequestId(incomingRequest._id);
          }
          return;
        }

        setRequestStatus('none');
      }
    } catch (err) {
      console.error('Error checking friend request status:', err);
    }
  };

  const handleFriendRequest = async (action) => {
    setProcessingRequest(true);
    setPendingAction(action);
    setActionError('');
    setActionSuccess('');

    try {
      let response;

      if (action === 'send') {
        response = await axiosInstance.post('/api/friends/request', {
          receiverId: userId,
        });

        if (response.data.success) {
          setRequestStatus('outgoing');
          setRequestId(response.data.data._id);
          setActionSuccess('Friend request sent!');
        } else {
          setActionError(response.data.message || 'Failed to send friend request.');
        }
      } else if (action === 'cancel' || action === 'reject') {
        response = await axiosInstance.post('/api/friends/respond', {
          requestId: requestId,
          status: 'rejected',
        });

        if (response.data.success) {
          setRequestStatus('none');
          setRequestId(null);
        } else {
          setActionError(response.data.message || 'Failed to update friend request.');
        }
      } else if (action === 'accept') {
        response = await axiosInstance.post('/api/friends/respond', {
          requestId: requestId,
          status: 'accepted',
        });

        if (response.data.success) {
          setRequestStatus('friends');
          setRequestId(null);
          setActionSuccess('You are now connected!');

          setTimeout(() => {
            checkFriendRequestStatus();
          }, 500);
        } else {
          setActionError(response.data.message || 'Failed to accept friend request.');
        }
      }
    } catch (err) {
      console.error('Error handling friend request:', err);
      setActionError(getErrorMessage(err));
    } finally {
      setProcessingRequest(false);
      setPendingAction(null);
    }
  };

  const navigateToChat = () => {
    navigate(`/chat/${userId}`);
  };

  const handleRemoveFriend = async () => {
    setProcessingRequest(true);
    setPendingAction('remove');
    setActionError('');
    setActionSuccess('');

    try {
      const response = await axiosInstance.delete('/api/friends/remove', {
        data: { friendId: userId },
      });

      if (response.data.success) {
        setRequestStatus('none');
        setRequestId(null);
        setConfirmRemoveOpen(false);
        setActionSuccess('Friend removed successfully.');
      } else {
        setActionError(response.data.message || 'Failed to remove friend. Please try again.');
      }
    } catch (err) {
      console.error('Error removing friend:', err);
      setActionError(getErrorMessage(err, 'An error occurred while removing friend. Please try again.'));
    } finally {
      setProcessingRequest(false);
      setPendingAction(null);
    }
  };

  if (loading) {
    return <PageLoading message="Loading profile…" />;
  }

  if (error || !user) {
    return (
      <PageError
        message={error || 'User not found'}
        onRetry={() => {
          fetchUserProfile();
          checkFriendRequestStatus();
        }}
      />
    );
  }

  const displayName = user.name || user.username;

  return (
    <AppLayout variant="gradient" width="4xl">
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Button>
      </div>

      <Card padding={false} className="overflow-hidden">
        {/* Cover banner */}
        <div className="h-28 sm:h-32 bg-gradient-to-r from-surface-900 via-primary-900 to-indigo-900 relative">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59,93,251,0.5), transparent 55%), radial-gradient(circle at 80% 50%, rgba(16,185,129,0.35), transparent 50%)',
            }}
          />
        </div>

        {/* Profile header */}
        <div className="px-4 sm:px-6 pb-5 sm:pb-6 border-b border-surface-100">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Avatar name={displayName} size="2xl" online={user.online} className="ring-4 ring-white rounded-full" />
              <div className="pb-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-extrabold text-surface-900 font-display">{displayName}</h1>
                  {requestStatus === 'friends' && (
                    <Badge variant="accent" dot>Friends</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-sm text-surface-500 flex-wrap">
                  {user.profession && <span>{user.profession}</span>}
                  {user.profession && user.username && <span>·</span>}
                  {user.username && <span className="font-mono text-xs">@{user.username}</span>}
                  {typeof user.online === 'boolean' && (
                    <>
                      <span>·</span>
                      <span className={`text-xs font-medium ${user.online ? 'text-accent-600' : 'text-surface-400'}`}>
                        {user.online ? 'Online' : `Seen ${formatLastSeen(user.lastSeen)}`}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Friend action buttons */}
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
              {requestStatus === 'none' && (
                <Button
                  size="sm"
                  variant="primary"
                  loading={processingRequest && pendingAction === 'send'}
                  disabled={processingRequest}
                  onClick={() => handleFriendRequest('send')}
                  className="w-full sm:w-auto"
                >
                  {processingRequest && pendingAction === 'send' ? 'Sending…' : 'Add Friend'}
                </Button>
              )}

              {requestStatus === 'outgoing' && (
                <Button
                  size="sm"
                  variant="outline"
                  loading={processingRequest && pendingAction === 'cancel'}
                  disabled={processingRequest}
                  onClick={() => handleFriendRequest('cancel')}
                  className="w-full sm:w-auto !text-red-600 !border-red-200 hover:!bg-red-50"
                >
                  {processingRequest && pendingAction === 'cancel' ? 'Cancelling…' : 'Cancel Request'}
                </Button>
              )}

              {requestStatus === 'incoming' && (
                <>
                  <Button
                    size="sm"
                    variant="accent"
                    loading={processingRequest && pendingAction === 'accept'}
                    disabled={processingRequest}
                    onClick={() => handleFriendRequest('accept')}
                    className="flex-1 sm:flex-initial"
                  >
                    Accept Request
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    loading={processingRequest && pendingAction === 'reject'}
                    disabled={processingRequest}
                    onClick={() => handleFriendRequest('reject')}
                    className="flex-1 sm:flex-initial !text-red-600 !border-red-200 hover:!bg-red-50"
                  >
                    Decline
                  </Button>
                </>
              )}

              {requestStatus === 'friends' && (
                <>
                  <Button size="sm" variant="accent" onClick={navigateToChat} className="flex-1 sm:flex-initial">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    Message
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={processingRequest}
                    onClick={() => setConfirmRemoveOpen(true)}
                    className="flex-1 sm:flex-initial !text-red-600 !border-red-200 hover:!bg-red-50"
                  >
                    Remove
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Profile body */}
        <div className="p-4 sm:p-6 space-y-6">
          {actionError && (
            <Alert variant="error" onClose={() => setActionError('')}>
              {actionError}
            </Alert>
          )}
          {actionSuccess && (
            <Alert variant="success" onClose={() => setActionSuccess('')}>
              {actionSuccess}
            </Alert>
          )}

          {user.bio && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-surface-400 mb-2">About</h2>
              <p className="text-sm text-surface-700 leading-relaxed whitespace-pre-line bg-surface-50 rounded-xl p-4 border border-surface-100">
                {user.bio}
              </p>
            </div>
          )}

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-surface-400 mb-3">Profile Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Username', value: user.username ? `@${user.username}` : null },
                { label: 'Age', value: user.age ? `${user.age} years` : null },
                { label: 'Email', value: user.email },
                { label: 'Phone', value: user.phone },
              ]
                .filter((item) => item.value)
                .map(({ label, value }) => (
                  <div key={label} className="bg-surface-50 rounded-xl p-3.5 border border-surface-100">
                    <p className="text-[11px] font-medium text-surface-400 uppercase tracking-wider mb-0.5">{label}</p>
                    <p className="text-sm font-semibold text-surface-900">{value}</p>
                  </div>
                ))}
            </div>
          </div>

          {/* Current Travel */}
          {user.travelStatus && user.travelStatus.boardingStation && user.travelStatus.isActive && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-surface-400 mb-3">Current Journey</h2>

              <div className="bg-gradient-to-br from-primary-50/70 via-white to-accent-50/40 rounded-2xl p-5 border border-primary-100">
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-primary-100">
                  <div className="flex items-center gap-2">
                    {user.travelStatus.trainNumber && (
                      <span className="px-2 py-0.5 rounded bg-primary-600 text-white text-xs font-mono font-bold">
                        #{user.travelStatus.trainNumber}
                      </span>
                    )}
                    {user.travelStatus.trainName && (
                      <span className="text-sm font-bold text-surface-900">{user.travelStatus.trainName}</span>
                    )}
                  </div>
                  {user.travelStatus.preferredClass && (
                    <Badge variant="primary" size="md" className="font-mono">
                      Class {user.travelStatus.preferredClass}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-bold font-mono text-surface-900">
                      {user.travelStatus.boardingStation}
                    </p>
                    {user.travelStatus.boardingStationName && (
                      <p className="text-xs text-surface-500 truncate">{user.travelStatus.boardingStationName}</p>
                    )}
                  </div>
                  <div className="flex items-center mx-2 sm:mx-3 flex-shrink-0">
                    <div className="w-2 h-2 rounded-full bg-primary-500" />
                    <div className="w-8 sm:w-14 h-px bg-gradient-to-r from-primary-400 to-accent-500" />
                    <svg className="w-3.5 h-3.5 text-accent-600 -ml-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0 text-right">
                    <p className="text-base font-bold font-mono text-surface-900">
                      {user.travelStatus.destinationStation}
                    </p>
                    {user.travelStatus.destinationStationName && (
                      <p className="text-xs text-surface-500 truncate">{user.travelStatus.destinationStationName}</p>
                    )}
                  </div>
                </div>

                {user.travelStatus.travelDate && (
                  <div className="mt-3 pt-3 border-t border-primary-100 flex items-center justify-between text-xs">
                    <span className="text-surface-500">Travel Date</span>
                    <span className="font-semibold text-primary-700">
                      {new Date(user.travelStatus.travelDate).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      <ConfirmModal
        open={confirmRemoveOpen}
        onClose={() => setConfirmRemoveOpen(false)}
        onConfirm={handleRemoveFriend}
        loading={processingRequest && pendingAction === 'remove'}
        title="Remove friend?"
        description={`Are you sure you want to remove ${displayName} from your friends?`}
        confirmLabel="Remove"
      />
    </AppLayout>
  );
};

export default UserProfile;
