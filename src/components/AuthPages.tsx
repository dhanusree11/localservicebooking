import React, { useState } from 'react';
import { Briefcase, Home, Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AuthUser, ServiceCategory, UserRole } from '../types';
import { Button, useToast } from './ui/DesignSystem';

const AREAS = ['Downtown', 'Midtown', 'Westside', 'North Hills', 'Harborview', 'Oakridge'];

interface LoginPageProps {
  onSuccess: (user: AuthUser) => void;
  onGoRegister: () => void;
}

export function LoginPage({ onSuccess, onGoRegister }: LoginPageProps) {
  const { login } = useAuth();
  const { pushToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      pushToast({
        tone: 'success',
        title: `Welcome back, ${user.name}`,
        description:
          user.role === 'provider'
            ? 'Redirecting to your Service Provider workspace.'
            : 'Signed in to your Customer account.',
      });
      onSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white border border-slate-200 rounded-2xl p-7 shadow-xs">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Sign in to Homewell
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your customer bookings or service provider workspace.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
            Sign In
          </Button>
        </form>

        <p className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          Don&apos;t have an account yet?{' '}
          <button
            type="button"
            onClick={onGoRegister}
            className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-4 cursor-pointer"
          >
            Create an account
          </button>
        </p>
      </div>
    </section>
  );
}

interface RegisterPageProps {
  categories: ServiceCategory[];
  onSuccess: (user: AuthUser) => void;
  onGoLogin: () => void;
}

export function RegisterPage({ categories, onSuccess, onGoLogin }: RegisterPageProps) {
  const { register } = useAuth();
  const { pushToast } = useToast();

  const [role, setRole] = useState<UserRole>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Downtown');
  const [password, setPassword] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug || 'plumbing');
  const [headline, setHeadline] = useState('');
  const [hourlyRate, setHourlyRate] = useState('80');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '(415) 555-0100',
        area,
        password,
        role,
        categorySlug: role === 'provider' ? categorySlug : undefined,
        headline: role === 'provider' ? headline.trim() || undefined : undefined,
        hourlyRate: role === 'provider' ? Number(hourlyRate) || undefined : undefined,
      });
      pushToast({
        tone: 'success',
        title: 'Account created',
        description:
          user.role === 'provider'
            ? 'Your Service Provider profile and hub are ready.'
            : 'Welcome to Homewell! Start browsing or booking pros.',
      });
      onSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-7 shadow-xs">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Create your Homewell account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Choose your account type to get a tailored customer or service provider workspace.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Explicit Role Selector */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Account Role</span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  role === 'customer'
                    ? 'border-teal-700 bg-teal-50/50 ring-2 ring-teal-700/15'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                  <Home className="w-4 h-4 text-teal-700" />
                  <span>Customer</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Book trusted home pros & track requests
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRole('provider')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  role === 'provider'
                    ? 'border-teal-700 bg-teal-50/50 ring-2 ring-teal-700/15'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                  <Briefcase className="w-4 h-4 text-teal-700" />
                  <span>Service Provider</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Manage listing, incoming jobs & schedule
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Jordan Ellis"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(415) 555-0190"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-area" className="block text-xs font-medium text-slate-700 mb-1">
                Neighborhood / Area
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  id="reg-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  {AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {role === 'provider' && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <p className="text-xs font-semibold text-slate-900">Service Provider Listing Setup</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="reg-cat"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Primary Trade
                  </label>
                  <select
                    id="reg-cat"
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="reg-rate"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Hourly Rate ($ USD)
                  </label>
                  <input
                    id="reg-rate"
                    type="number"
                    min={25}
                    max={500}
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="reg-headline"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Service Headline
                </label>
                <input
                  id="reg-headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g., Licensed Master Plumber · Same-Day Diagnostics"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-slate-700 mb-1">
              Password (minimum 6 characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Create a secure password"
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
            Create {role === 'provider' ? 'Provider' : 'Customer'} Account
          </Button>
        </form>

        <p className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          Already registered?{' '}
          <button
            type="button"
            onClick={onGoLogin}
            className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-4 cursor-pointer"
          >
            Sign in instead
          </button>
        </p>
      </div>
    </section>
  );
}
