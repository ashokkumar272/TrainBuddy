import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance, { setToken } from '../utils/axios';
import { getErrorMessage } from '../utils/getErrorMessage';
import AuthLayout from '../components/layout/AuthLayout';
import { Button, Input, Alert } from '../components/ui';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/users/login' : '/api/users/register';

      if (!isLogin && !formData.email) {
        setError('Email is required for registration');
        setLoading(false);
        return;
      }

      const response = await axiosInstance.post(endpoint, formData);

      if (response.data.success) {
        setToken(response.data.token);
        localStorage.setItem('userId', response.data.userId);

        if (isLogin) {
          navigate('/search');
        } else {
          navigate('/profile-setup');
        }
      }
    } catch (err) {
      console.error('Login/Register error:', err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (loginMode) => {
    if (isLogin === loginMode) return;
    setIsLogin(loginMode);
    setError('');
    setFormData({ username: '', email: '', password: '' });
  };

  return (
    <AuthLayout
      title={isLogin ? 'Welcome back' : 'Create your account'}
      subtitle={
        isLogin
          ? 'Sign in to manage your trips and travel buddies'
          : 'Join TrainBuddy to connect with fellow rail travelers'
      }
    >
      {/* Segmented mode switcher */}
      <div className="grid grid-cols-2 p-1 bg-surface-100 rounded-xl border border-surface-200/70 mb-6">
        <button
          type="button"
          onClick={() => switchMode(true)}
          className={`py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
            isLogin
              ? 'bg-white text-surface-900 shadow-xs ring-1 ring-black/5'
              : 'text-surface-500 hover:text-surface-800'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchMode(false)}
          className={`py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
            !isLogin
              ? 'bg-white text-surface-900 shadow-xs ring-1 ring-black/5'
              : 'text-surface-500 hover:text-surface-800'
          }`}
        >
          Create account
        </button>
      </div>

      {error && (
        <Alert variant="error" className="mb-5" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          type="text"
          id="username"
          label="Username"
          value={formData.username}
          onChange={handleChange}
          placeholder="e.g. aarav_travels"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          required
        />

        {!isLogin && (
          <div className="animate-fade-in">
            <Input
              type="email"
              id="email"
              label="Email address"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              required
            />
          </div>
        )}

        <div>
          <label
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-surface-600"
            htmlFor="password"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              required
              className="w-full px-4 py-2.5 pr-12 text-sm rounded-xl border border-surface-200 hover:border-surface-300 bg-white placeholder-surface-400 text-surface-900 shadow-xs transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 rounded-lg text-surface-400 hover:text-surface-700 transition-colors"
            >
              {showPassword ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          loading={loading}
          className="w-full !py-3 mt-2 shadow-glow"
        >
          {loading
            ? 'Please wait…'
            : isLogin
              ? 'Sign in to TrainBuddy'
              : 'Create account & continue'}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Login;
