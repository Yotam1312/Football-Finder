import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// ForgotPasswordPage — the user enters their email and we send a reset link.
// The backend always answers the same way (whether or not the email exists),
// so we always show the same "check your inbox" message.
//
// Running locally? No real email is sent — the backend console prints an
// "Password reset email preview" link where you can open the email.
export const ForgotPasswordPage: React.FC = () => {
  useDocumentTitle('Forgot Password');

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSent(true);
      } else if (res.status === 429) {
        setError('Too many attempts. Please wait a few minutes and try again.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="min-h-screen bg-gray-50 flex items-center justify-center px-4"
    >
      <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Forgot your password?</h1>

        {sent ? (
          <>
            <p className="text-sm text-gray-600 mb-6">
              If an account exists for <span className="font-medium">{email}</span>, we've sent a link
              to reset your password. It works once and expires in 1 hour.
            </p>
            <p className="text-xs text-gray-400 mb-6">
              Signed up with Google? You can also just use “Continue with Google” on the login page.
            </p>
            <Link
              to="/login"
              className="block w-full bg-green-600 text-white text-center py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
            >
              Back to log in
            </Link>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-6">
              Enter the email you signed up with and we'll send you a link to choose a new password.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="you@example.com"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-green-600 text-white py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]"
              >
                {isSubmitting ? 'Sending...' : 'Send reset link'}
              </button>
            </form>

            <p className="text-sm text-center text-gray-500 mt-4">
              Remembered it?{' '}
              <Link to="/login" className="text-green-600 hover:underline">Log in</Link>
            </p>
          </>
        )}
      </div>
    </motion.div>
  );
};
