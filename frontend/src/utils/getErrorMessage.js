const FALLBACK = 'An error occurred. Please try again.';

/**
 * Turn an axios or network error into a short message safe to show in the UI.
 * Covers both raw axios errors and the plain Errors thrown by the axios interceptor.
 */
export function getErrorMessage(error, fallback = FALLBACK) {
  if (!error) return fallback;

  const code = error.code;
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;
  const message = typeof error.message === 'string' ? error.message : '';

  if (code === 'ECONNABORTED' || /timeout/i.test(message)) {
    return 'Request timed out. Please check your internet connection and try again.';
  }

  if (code === 'ERR_NETWORK' || /network error/i.test(message)) {
    return 'Network error. Please check your connection and make sure the server is running.';
  }

  if (status === 0 || /unable to connect|cannot connect/i.test(message)) {
    return 'Cannot connect to server. Please check if the backend is running.';
  }

  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage;
  }

  if (message && message !== 'Request failed with status code ' + status) {
    return message;
  }

  return fallback;
}
