'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Mail, Lock, Building2, MapPin, FileText, AlertCircle, Loader } from 'lucide-react';

export default function SignUp() {
  const router = useRouter();
  const supabase = createClientComponentClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'auth' | 'profile'>('auth');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    region: '',
    description: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAuthSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Sign up with Supabase Auth
      const { data, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      // Move to profile setup
      setStep('profile');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleProfileComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Register NGO
      const response = await fetch('/api/ngo/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          region: formData.region,
          description: formData.description,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to register NGO');
        setLoading(false);
        return;
      }

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
            Bridge Needs
          </div>
          <p className="text-slate-400">Join the social impact revolution</p>
        </div>

        {/* Form Card */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex gap-3">
              <AlertCircle className="text-red-400 flex-shrink-0" size={20} />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {step === 'auth' ? (
            <form onSubmit={handleAuthSignUp} className="space-y-4">
              <h2 className="text-2xl font-bold mb-6">Create Your Account</h2>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-3 text-slate-400"
                    size={18}
                  />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="input-field pl-10"
                    placeholder="your@organization.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-3 text-slate-400"
                    size={18}
                  />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className="input-field pl-10"
                    placeholder="••••••••"
                  />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Minimum 8 characters
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading && <Loader size={18} className="animate-spin" />}
                {loading ? 'Creating Account...' : 'Continue'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleProfileComplete} className="space-y-4">
              <h2 className="text-2xl font-bold mb-6">Organization Profile</h2>

              {/* Organization Name */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Organization Name
                </label>
                <div className="relative">
                  <Building2
                    className="absolute left-3 top-3 text-slate-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="input-field pl-10"
                    placeholder="Your NGO Name"
                  />
                </div>
              </div>

              {/* Region */}
              <div>
                <label className="block text-sm font-medium mb-2">Region</label>
                <div className="relative">
                  <MapPin
                    className="absolute left-3 top-3 text-slate-400"
                    size={18}
                  />
                  <select
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                    required
                    className="input-field pl-10"
                  >
                    <option value="">Select region</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Organization Description
                </label>
                <div className="relative">
                  <FileText
                    className="absolute left-3 top-3 text-slate-400"
                    size={18}
                  />
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    minLength={20}
                    className="input-field pl-10 min-h-24"
                    placeholder="Tell us about your organization's mission and focus areas..."
                  />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Minimum 20 characters
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading && <Loader size={18} className="animate-spin" />}
                {loading ? 'Registering...' : 'Complete Registration'}
              </button>
            </form>
          )}

          {/* Login Link */}
          {step === 'auth' && (
            <p className="text-center text-slate-400 text-sm mt-6">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-cyan-400 hover:text-cyan-300">
                Log in
              </Link>
            </p>
          )}
        </div>

        {/* DPDP Notice */}
        <p className="text-xs text-slate-500 text-center mt-6">
          By signing up, you agree to our Terms of Service and Privacy Policy.
          We comply with the DPDP Act and ensure your data is secure.
        </p>
      </div>
    </div>
  );
}
