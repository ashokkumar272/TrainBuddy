import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axios';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { useNavigate } from 'react-router-dom';
import { Alert, Avatar, Badge, Button, Card, ConfirmModal } from '../ui';

const Suggested = ({ id, name, profession, bio, isFriend: initialIsFriend, travelDetails }) => {
  const [inviting, setInviting] = useState(false);
  const [invited, setInvited] = useState(false);
  const [isFriend, setIsFriend] = useState(initialIsFriend || false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isFriend) {
      checkExistingRequest();
      checkFriendshipStatus();
    }
  }, []);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const checkExistingRequest = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await axiosInstance.get('/api/friends/requests');

      if (response.data.success) {
        const { outgoing, incoming } = response.data.data;

        const outgoingPendingRequest = outgoing.find(
          (req) => req.receiver._id === id && req.status === 'pending'
        );

        if (outgoingPendingRequest) {
          setInvited(true);
          setRequestId(outgoingPendingRequest._id);
        }

        const outgoingAcceptedRequest = outgoing.find(
          (req) => req.receiver._id === id && req.status === 'accepted'
        );
        const incomingAcceptedRequest = incoming.find(
          (req) => req.sender._id === id && req.status === 'accepted'
        );

        if (outgoingAcceptedRequest || incomingAcceptedRequest) {
          setIsFriend(true);
        }
      }
    } catch (error) {
      console.error('Error checking existing request:', error);
    }
  };

  const checkFriendshipStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axiosInstance.get('/api/users/me');

      if (response.data.success && response.data.user.friends) {
        const isFriendFound = response.data.user.friends.some(
          (friendId) => friendId.toString() === id.toString()
        );

        if (isFriendFound) {
          setIsFriend(true);
        }
      }
    } catch (error) {
      console.error('Error checking friendship status:', error);
    }
  };

  const handleInvite = async () => {
    if (invited && requestId) return handleDeleteRequest();

    setInviting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please sign in to send an invitation');
        setInviting(false);
        return;
      }

      const response = await axiosInstance.post('/api/friends/request', { receiverId: id });

      if (response.data.success) {
        setInvited(true);
        setRequestId(response.data.data._id);
        setSuccessMessage('Invitation sent!');
      } else {
        setError(response.data.message || 'Failed to send invitation');
      }
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setInviting(false);
    }
  };

  const handleDeleteRequest = async () => {
    setInviting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await axiosInstance.post('/api/friends/respond', {
        requestId,
        status: 'rejected',
      });

      if (response.data.success) {
        setInvited(false);
        setRequestId(null);
        setSuccessMessage('Invitation cancelled.');
      } else {
        setError(response.data.message || 'Failed to cancel invitation');
      }
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveFriend = async () => {
    setInviting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please sign in to remove friend');
        setInviting(false);
        return;
      }

      const response = await axiosInstance.delete('/api/friends/remove', {
        data: { friendId: id },
      });

      if (response.data.success) {
        setIsFriend(false);
        setConfirmRemoveOpen(false);
        setSuccessMessage('Removed from friends.');
      } else {
        setError(response.data.message || 'Failed to remove friend');
      }
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setInviting(false);
    }
  };

  const viewProfile = () => navigate(`/user-profile/${id}`);

  const goToChat = (e) => {
    e.stopPropagation();
    navigate(`/chat/${id}`);
  };

  return (
    <>
      <Card
        hover
        padding={false}
        className="cursor-pointer overflow-hidden animate-fade-in"
        onClick={viewProfile}
      >
        <div className="p-4 sm:p-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
            <div className="flex items-start gap-3.5 flex-1 min-w-0">
              <Avatar name={name} size="lg" />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-base text-surface-900 truncate font-display">{name}</h3>
                  {isFriend && (
                    <Badge variant="accent" size="sm">Connected</Badge>
                  )}
                </div>
                {profession && (
                  <p className="text-xs font-medium text-surface-500 mt-0.5">{profession}</p>
                )}
                {bio && (
                  <p className="text-xs text-surface-600 mt-1.5 line-clamp-2 leading-relaxed">{bio}</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex-shrink-0 w-full sm:w-auto" onClick={(e) => e.stopPropagation()}>
              {isFriend ? (
                <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-1.5">
                  <Button size="xs" variant="accent" onClick={goToChat} className="w-full sm:w-auto">
                    Chat
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => setConfirmRemoveOpen(true)}
                    className="w-full sm:w-auto !text-red-600 hover:!bg-red-50 border border-red-100 sm:border-transparent"
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <Button
                  size="xs"
                  variant={invited ? 'outline' : 'primary'}
                  loading={inviting}
                  onClick={handleInvite}
                  className={`w-full sm:w-auto ${invited ? '!text-red-600 !border-red-200 hover:!bg-red-50' : ''}`}
                >
                  {inviting
                    ? invited ? 'Cancelling…' : 'Sending…'
                    : invited ? 'Cancel Invite' : 'Connect'}
                </Button>
              )}
            </div>
          </div>

          {/* Travel details ticket stub */}
          {travelDetails &&
            (travelDetails.trainNumber ||
              travelDetails.preferredClass ||
              travelDetails.boardingStation ||
              travelDetails.destinationStation) && (
              <div className="mt-4 bg-surface-50 rounded-xl p-3.5 border border-surface-100">
                {(travelDetails.trainNumber || travelDetails.trainName) && (
                  <div className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-surface-200/70">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />
                      <span className="text-surface-800 text-xs font-semibold truncate">
                        {travelDetails.trainNumber && (
                          <span className="font-mono font-bold text-primary-700">#{travelDetails.trainNumber}</span>
                        )}
                        {travelDetails.trainName && ` · ${travelDetails.trainName}`}
                      </span>
                    </div>
                    {travelDetails.preferredClass && (
                      <Badge variant="primary" size="sm" className="font-mono">
                        {travelDetails.preferredClass}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-surface-900 truncate">
                      {travelDetails.boardingStationName || travelDetails.boardingStation}
                    </p>
                    {travelDetails.boardingStationName && travelDetails.boardingStation && (
                      <p className="text-[10px] font-mono text-surface-500">{travelDetails.boardingStation}</p>
                    )}
                  </div>

                  <div className="flex items-center mx-2 flex-shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                    <div className="w-8 h-px bg-primary-300" />
                    <svg className="w-2.5 h-2.5 text-primary-500 -ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0 text-right">
                    <p className="text-xs font-bold text-surface-900 truncate">
                      {travelDetails.destinationStationName || travelDetails.destinationStation}
                    </p>
                    {travelDetails.destinationStationName && travelDetails.destinationStation && (
                      <p className="text-[10px] font-mono text-surface-500">{travelDetails.destinationStation}</p>
                    )}
                  </div>
                </div>

                {travelDetails.travelDate && (
                  <div className="mt-2.5 pt-2 border-t border-surface-200/70 flex items-center justify-between text-[11px] text-surface-500">
                    <span className="flex items-center gap-1.5 font-medium text-primary-700">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {new Date(travelDetails.travelDate).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    <span className="text-surface-400 font-medium">View profile →</span>
                  </div>
                )}
              </div>
            )}

          {/* Status messages */}
          {(error || successMessage) && (
            <div className="mt-3 space-y-2" onClick={(e) => e.stopPropagation()}>
              {error && (
                <Alert variant="error" className="py-2 px-3 text-xs" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}
              {successMessage && (
                <Alert variant="success" className="py-2 px-3 text-xs">
                  {successMessage}
                </Alert>
              )}
            </div>
          )}
        </div>
      </Card>

      <ConfirmModal
        open={confirmRemoveOpen}
        onClose={() => setConfirmRemoveOpen(false)}
        onConfirm={handleRemoveFriend}
        loading={inviting}
        title="Remove friend?"
        description={`Are you sure you want to remove ${name} from your friends list?`}
        confirmLabel="Remove"
      />
    </>
  );
};

export default Suggested;
