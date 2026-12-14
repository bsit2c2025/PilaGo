import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(username, password);
      setUsername('');
      setPassword('');
      if (user.role === 'ADMIN' && user.is_active !== false)
        navigate('/dispatcher');
      else navigate('/passenger');
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Invalid username/phone or password',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-50/50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-brand-900 items-center justify-center text-white font-extrabold text-2xl shadow-md mb-3">
          <span className="text-gold-500">P</span>G
        </div>
        <h2 className="text-3xl font-extrabold text-brand-900 tracking-tight">
          PilaGo Portal
        </h2>
        <p className="mt-1.5 text-sm text-gray-600">
          Smart Tricycle Queue Management & Transparent Fares
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-subtle rounded-2xl border border-gray-200">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-3 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                Username or Phone Number
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. passenger_maria"
                className="w-full min-h-12 px-3.5 py-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-12 px-3.5 py-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 mt-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-lg text-sm shadow transition flex items-center justify-center"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
