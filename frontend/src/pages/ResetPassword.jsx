// ============================================
// RESET PASSWORD PAGE
// ============================================
// Allows users to set a new password using a reset token.
// The token comes from either:
// - The email reset link (?token=xxx in URL)
// - Successful security question verification
// ============================================

import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../api/client';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // -----------------------------------------
  // STATE
  // -----------------------------------------
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // -----------------------------------------
  // GET TOKEN FROM URL
  // -----------------------------------------
  useEffect(() => {
    const urlToken = searchParams.get('token');
    if (urlToken) {
      setToken(urlToken);
    } else {
      setError('No reset token provided. Please request a new password reset link.');
    }
  }, [searchParams]);

  // -----------------------------------------
  // HANDLER
  // -----------------------------------------
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await authApi.resetPassword(token, newPassword);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // RENDER: SUCCESS
  // -----------------------------------------
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-tertiary)] py-12 px-4">
        <div className="max-w-md w-full glass p-8 text-center">
          <div className="w-16 h-16 bg-[var(--success-muted)] rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <h1
            className="text-2xl font-bold mb-2"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
          >
            Password Reset Successful!
          </h1>
          <p className="text-[var(--text-muted)] mb-6">
            Your password has been updated. You can now log in with your new password.
          </p>
          <Link
            to="/login"
            className="btn btn-primary inline-block"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // RENDER: FORM
  // -----------------------------------------
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-tertiary)] py-12 px-4">
      <div className="max-w-md w-full glass p-8">
        <h1
          className="text-2xl font-bold text-center mb-2"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
        >
          Reset Your Password
        </h1>
        <p className="text-center text-[var(--text-muted)] mb-6">
          Enter your new password below.
        </p>

        {error && (
          <div className="bg-[var(--danger-muted)] text-[var(--danger)] p-3 rounded-md mb-4 text-sm">
            {error}
          </div>
        )}

        {/* No token error - show link to request new one */}
        {!token ? (
          <div className="text-center">
            <Link
              to="/forgot-password"
              className="text-[var(--accent)] hover:text-[var(--accent-hover)] hover:underline"
            >
              Request a new reset link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                New Password
              </label>
              <input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="input w-full"
                placeholder="At least 6 characters"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="input w-full"
                placeholder="Confirm your new password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full disabled:opacity-50"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          <Link to="/login" className="text-[var(--accent)] hover:text-[var(--accent-hover)] hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
