import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import axiosInstance, { removeToken, isAuthenticated } from '../../utils/axios';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { Alert, Avatar, Badge, Button, EmptyState, IconButton, Modal } from '../ui';

const BrandMark = () => (
  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 via-primary-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-primary-600/25 group-hover:shadow-md group-hover:shadow-primary-600/30 transition-all duration-200">
    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 17l-2.5 3M16 17l2.5 3M7 4h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3zm1.5 9.5h.01M15.5 13.5h.01M7 8h10v3H7V8z" />
    </svg>
  </div>
);

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [invitations, setInvitations] = useState([]);
  const [respondingId, setRespondingId] = useState(null);
  const [inviteError, setInviteError] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileNotifs, setShowMobileNotifs] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const { pathname } = useLocation();
  const showTabBar = !!user && !pathname.startsWith('/chat');

  useEffect(() => {
    document.body.classList.toggle('has-tabbar', showTabBar);
    return () => document.body.classList.remove('has-tabbar');
  }, [showTabBar]);

  useEffect(() => {
    setMenuOpen(false);
    setShowNotifications(false);
    setShowMobileNotifs(false);
    setShowProfileMenu(false);
  }, [pathname]);

  const fetchUserData = async () => {
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    try {
      const response = await axiosInstance.get('/api/users/me');
      if (response.data.success) {
        setUser(response.data.user);
        fetchFriendRequests();
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      if (error.response?.status === 401) handleLogout();
    } finally {
      setLoading(false);
    }
  };

  const fetchFriendRequests = async () => {
    try {
      const response = await axiosInstance.get('/api/friends/requests');
      if (response.data.success) setInvitations(response.data.data.incoming || []);
    } catch (error) {
      console.error('Error fetching friend requests:', error);
    }
  };

  const handleAcceptInvite = async (requestId) => {
    setRespondingId(requestId);
    setInviteError('');
    try {
      const response = await axiosInstance.post('/api/friends/respond', { requestId, status: 'accepted' });
      if (response.data.success) {
        setInvitations((prev) => prev.filter((inv) => inv._id !== requestId));
      } else {
        setInviteError(response.data.message || 'Failed to accept invitation.');
      }
    } catch (error) {
      console.error('Error accepting invitation:', error);
      setInviteError(getErrorMessage(error, 'Failed to accept invitation.'));
    } finally {
      setRespondingId(null);
    }
  };

  const handleRejectInvite = async (requestId) => {
    setRespondingId(requestId);
    setInviteError('');
    try {
      const response = await axiosInstance.post('/api/friends/respond', { requestId, status: 'rejected' });
      if (response.data.success) {
        setInvitations((prev) => prev.filter((inv) => inv._id !== requestId));
      } else {
        setInviteError(response.data.message || 'Failed to decline invitation.');
      }
    } catch (error) {
      console.error('Error rejecting invitation:', error);
      setInviteError(getErrorMessage(error, 'Failed to decline invitation.'));
    } finally {
      setRespondingId(null);
    }
  };

  useEffect(() => {
    fetchUserData();
    const interval = setInterval(() => {
      if (isAuthenticated()) fetchFriendRequests();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (userId) await axiosInstance.post('/api/users/logout', { userId });
      removeToken();
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      removeToken();
      setUser(null);
      navigate('/login');
    }
  };

  const toggleNotifications = () => {
    setShowNotifications((prev) => !prev);
    setShowProfileMenu(false);
  };
  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const toggleProfileMenu = () => {
    setShowProfileMenu((prev) => !prev);
    setShowNotifications(false);
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 flex items-center gap-2 ${
      isActive
        ? 'bg-primary-50 text-primary-700 font-semibold ring-1 ring-inset ring-primary-600/10'
        : 'text-surface-600 hover:text-surface-900 hover:bg-surface-100/80'
    }`;

  const displayName = user?.name || user?.username || '';
  const firstName = displayName.split(' ')[0];

  const tabs = [
    { to: '/', label: 'Explore', end: true, icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { to: '/friends', label: 'Friends', badge: invitations.length, icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { to: '/dashboard', label: 'Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
  ];

  return (
    <>
    <nav className="fixed top-0 inset-x-0 z-[999] bg-white/85 backdrop-blur-xl border-b border-surface-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo + Primary Links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <BrandMark />
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-extrabold text-surface-900 tracking-tight font-display">
                  Train<span className="text-primary-600">Buddy</span>
                </span>
              </div>
            </Link>

            {/* Desktop Primary Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Explore
              </NavLink>
              {user && (
                <>
                  <NavLink to="/dashboard" className={navLinkClass}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/friends" className={navLinkClass}>
                    Friends
                    {invitations.length > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold bg-primary-600 text-white rounded-full leading-none">
                        {invitations.length}
                      </span>
                    )}
                  </NavLink>
                </>
              )}
            </div>
          </div>

          {/* Mobile notification bell + hamburger */}
          <div className="flex items-center gap-1 lg:hidden">
            {user && (
              <IconButton
                label="Notifications"
                size="lg"
                onClick={() => {
                  setShowMobileNotifs(true);
                  setMenuOpen(false);
                }}
                className="relative text-surface-600"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {invitations.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                    {invitations.length}
                  </span>
                )}
              </IconButton>
            )}
            <IconButton
              label="Toggle menu"
              size="lg"
              className="text-surface-600"
              onClick={toggleMenu}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />}
              </svg>
            </IconButton>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            {loading ? (
              <div className="h-9 w-28 skeleton rounded-xl" />
            ) : user ? (
              <>
                {/* Notification bell */}
                <div className="relative" ref={notifRef}>
                  <IconButton
                    label="Notifications"
                    onClick={toggleNotifications}
                    className={`relative rounded-xl border transition-colors ${
                      showNotifications
                        ? 'bg-primary-50 border-primary-200 text-primary-700'
                        : 'bg-white border-surface-200/80 text-surface-600 hover:text-surface-900 hover:bg-surface-50'
                    }`}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {invitations.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                        {invitations.length}
                      </span>
                    )}
                  </IconButton>

                  {/* Notification dropdown */}
                  {showNotifications && (
                    <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-surface-200/90 overflow-hidden animate-fade-in-down z-[9999]">
                      <div className="px-4 py-3.5 border-b border-surface-100 flex items-center justify-between bg-surface-50/70">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-surface-900 font-display">Notifications</h3>
                          {invitations.length > 0 && (
                            <Badge variant="primary" size="sm">{invitations.length}</Badge>
                          )}
                        </div>
                        <button
                          onClick={() => { setShowNotifications(false); navigate('/dashboard'); }}
                          className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                        >
                          Manage all
                        </button>
                      </div>
                      {inviteError && (
                        <Alert variant="error" className="mx-3 mt-2.5 py-2 px-3 text-xs" onClose={() => setInviteError('')}>
                          {inviteError}
                        </Alert>
                      )}
                      <div className="max-h-80 overflow-y-auto divide-y divide-surface-100">
                        {invitations.length > 0 ? (
                          invitations.map((invitation) => (
                            <div key={invitation._id} className="px-4 py-3.5 hover:bg-surface-50/80 transition-colors">
                              <div className="flex items-start gap-3">
                                <Avatar name={invitation.sender.name || invitation.sender.username} size="sm" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm text-surface-800 leading-snug">
                                    <span className="font-semibold text-surface-900">
                                      {invitation.sender.name || invitation.sender.username}
                                    </span>{' '}
                                    wants to connect as a travel buddy
                                  </p>
                                  {invitation.sender.profession && (
                                    <p className="text-xs text-surface-500 mt-0.5">{invitation.sender.profession}</p>
                                  )}
                                  <div className="flex gap-2 mt-2.5">
                                    <Button
                                      size="xs"
                                      variant="accent"
                                      loading={respondingId === invitation._id}
                                      disabled={respondingId === invitation._id}
                                      onClick={() => handleAcceptInvite(invitation._id)}
                                    >
                                      Accept
                                    </Button>
                                    <Button
                                      size="xs"
                                      variant="outline"
                                      disabled={respondingId === invitation._id}
                                      onClick={() => handleRejectInvite(invitation._id)}
                                    >
                                      Decline
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <EmptyState
                            title="All caught up"
                            description="No pending buddy requests right now."
                            className="py-10"
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile menu */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={toggleProfileMenu}
                    className={`flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border transition-all duration-150 ${
                      showProfileMenu
                        ? 'bg-primary-50/70 border-primary-200'
                        : 'bg-white border-surface-200/80 hover:border-surface-300 hover:bg-surface-50'
                    }`}
                  >
                    <Avatar name={displayName} size="sm" online={user.online} />
                    <span className="text-sm font-semibold text-surface-800 max-w-[110px] truncate">
                      {firstName}
                    </span>
                    <svg className={`w-4 h-4 text-surface-400 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2.5 w-60 bg-white rounded-2xl shadow-xl border border-surface-200/90 overflow-hidden animate-fade-in-down z-[9999]">
                      <div className="px-4 py-3.5 border-b border-surface-100 bg-surface-50/70">
                        <p className="text-sm font-bold text-surface-900 truncate font-display">{displayName}</p>
                        <p className="text-xs text-surface-500 truncate mt-0.5">{user.email}</p>
                      </div>
                      <div className="p-1.5">
                        {[
                          { to: '/dashboard', label: 'Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
                          { to: '/friends', label: 'My Friends', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z' },
                          { to: '/', label: 'Search Trains', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
                        ].map((item) => (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setShowProfileMenu(false)}
                            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-surface-600 hover:bg-surface-100/80 hover:text-surface-900 transition-colors"
                          >
                            <svg className="w-4 h-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                              <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                            </svg>
                            {item.label}
                          </NavLink>
                        ))}
                      </div>
                      <div className="border-t border-surface-100 p-1.5">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink to="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </NavLink>
                <NavLink to="/login">
                  <Button variant="primary" size="sm" className="shadow-sm shadow-primary-600/20">
                    Get Started
                  </Button>
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-surface-200/70 bg-white/95 backdrop-blur-xl animate-fade-in-down shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {user && (
              <div className="flex items-center gap-3 px-3 py-2.5 mb-2 bg-surface-50 rounded-xl border border-surface-100">
                <Avatar name={displayName} size="sm" online={user.online} />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-surface-900 truncate">{displayName}</p>
                  <p className="text-xs text-surface-500 truncate">{user.email}</p>
                </div>
              </div>
            )}
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={toggleMenu}
            >
              Explore
            </NavLink>
            {loading ? (
              <div className="px-3 py-2.5">
                <div className="h-4 w-24 skeleton rounded" />
              </div>
            ) : user ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={navLinkClass}
                  onClick={toggleMenu}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/friends"
                  className={navLinkClass}
                  onClick={toggleMenu}
                >
                  Friends
                  {invitations.length > 0 && (
                    <Badge variant="danger" size="sm">{invitations.length}</Badge>
                  )}
                </NavLink>
                <div className="pt-2 mt-2 border-t border-surface-100">
                  <button
                    onClick={() => {
                      handleLogout();
                      toggleMenu();
                    }}
                    className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-2">
                <NavLink to="/login" onClick={toggleMenu}>
                  <Button variant="primary" size="md" className="w-full">
                    Sign in / Get Started
                  </Button>
                </NavLink>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>

    {/* Mobile Notifications Bottom Sheet */}
    <Modal
      open={showMobileNotifs}
      onClose={() => setShowMobileNotifs(false)}
      title="Buddy Requests"
      description={
        invitations.length > 0
          ? `${invitations.length} pending ${invitations.length === 1 ? 'request' : 'requests'}`
          : undefined
      }
    >
      {inviteError && (
        <Alert variant="error" className="mb-3 py-2 px-3 text-xs" onClose={() => setInviteError('')}>
          {inviteError}
        </Alert>
      )}
      {invitations.length > 0 ? (
        <div className="divide-y divide-surface-100 -mx-5 sm:-mx-6">
          {invitations.map((invitation) => (
            <div key={invitation._id} className="px-5 sm:px-6 py-3.5">
              <div className="flex items-start gap-3">
                <Avatar name={invitation.sender.name || invitation.sender.username} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-surface-800 leading-snug">
                    <span className="font-semibold text-surface-900">
                      {invitation.sender.name || invitation.sender.username}
                    </span>{' '}
                    wants to connect as a travel buddy
                  </p>
                  {invitation.sender.profession && (
                    <p className="text-xs text-surface-500 mt-0.5">{invitation.sender.profession}</p>
                  )}
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <Button
                      size="sm"
                      variant="accent"
                      loading={respondingId === invitation._id}
                      disabled={respondingId === invitation._id}
                      onClick={() => handleAcceptInvite(invitation._id)}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={respondingId === invitation._id}
                      onClick={() => handleRejectInvite(invitation._id)}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="All caught up"
          description="No pending buddy requests right now."
          className="py-6"
        />
      )}
      <div className="mt-4 pt-3 border-t border-surface-100">
        <Button
          variant="outline"
          size="md"
          className="w-full"
          onClick={() => {
            setShowMobileNotifs(false);
            navigate('/dashboard');
          }}
        >
          Manage all in Dashboard
        </Button>
      </div>
    </Modal>

    {/* Phone bottom tab bar (outside <nav> so backdrop-filter doesn't break fixed positioning) */}
    {showTabBar && (
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-[998] bg-white/95 backdrop-blur-xl border-t border-surface-200/80 pb-safe">
        <div className="grid grid-cols-3 h-16">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-primary-600' : 'text-surface-500 active:text-surface-800'
                }`
              }
            >
              <span className="relative">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                </svg>
                {tab.badge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </span>
              {tab.label}
            </NavLink>
          ))}
        </div>
      </div>
    )}
    </>
  );
};

export default Navbar;
