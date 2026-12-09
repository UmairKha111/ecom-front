import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../utils/format';

export function RegisterPage() {
  const { register } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = searchParams.get('redirect') || '/account';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Please enter your full name, valid email, and a password of at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      toast.success('Your Mahek Jewellery account is ready');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#1A3763]/5 py-10 sm:py-16 lg:py-24 px-4 sm:px-6">
      <div className="max-w-md mx-auto bg-white border border-[#E1E7F0] overflow-hidden">
        <div className="bg-[#1A3763] text-white px-6 sm:px-8 py-6 sm:py-7 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B8C7DC] mb-1.5">
            Join the House
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-white mb-2">
            Create Account
          </h1>
          <p className="text-xs text-[#D6E0EE]">
            Save your shopping bag and track every Mahek order effortlessly.
          </p>
        </div>
        <div className="p-6 sm:p-10">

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
            <label htmlFor="register-name" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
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
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#E1E7F0] text-center text-xs text-[#5A6B84]">
          Already have an account?{' '}
          <Link
            to={`/login${redirectTo !== '/account' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="text-[#1A3763] underline underline-offset-4 decoration-[#B8C7DC]"
          >
            Sign In
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
}
