import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BRAND_LOGO_URL } from '../../config/site';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { extractErrorMessage } from '../../utils/format';

export function AdminLoginPage() {
  const { isAuthenticated, login } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Administrator email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success('Signed in to Mahek Atelier Admin');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid administrator credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A3763] flex flex-col items-center justify-center px-4 py-8 sm:py-12">
      <div className="text-center mb-5 sm:mb-6">
        <img
          src={BRAND_LOGO_URL}
          alt="Mahek Jewellery Logo"
          className="h-28 sm:h-32 w-auto mx-auto object-contain"
        />
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#B8C7DC] mt-2">
          ATELIER ADMIN CONSOLE
        </p>
      </div>

      <div className="w-full max-w-md bg-white border border-white/15 p-6 sm:p-10 shadow-xl">
        <h1 className="font-serif text-2xl text-[#1A3763] text-center mb-2">
          Administrator Sign In
        </h1>
        <p className="text-xs text-[#5A6B84] text-center mb-7">
          Separate Bearer-token session for catalog and order management.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 p-3.5 bg-[#FDF4F4] border border-[#8B3A3A]/40 text-xs text-[#8B3A3A]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em] hover:bg-[#1A3763]/90 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Authenticating...' : 'Sign In to Console'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#E1E7F0] text-center">
          <Link
            to="/"
            className="text-xs uppercase tracking-wider text-[#5A6B84] hover:text-[#1A3763]"
          >
            Return to Customer Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
