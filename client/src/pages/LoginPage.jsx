import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isSignUp) {
        await register(email, password);
      } else {
        await login(email, password);
      }
      navigate('/profiles');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black/90 flex flex-col justify-between px-6 py-6 bg-[radial-gradient(circle_at_top,#2b0606_0%,#000000_70%)]">
      <header className="max-w-6xl w-full mx-auto">
        <span className="text-3xl md:text-4xl font-black tracking-wider text-[#E50914] select-none">
          NETFLIX
        </span>
      </header>

      <main className="max-w-md w-full mx-auto bg-black/80 border border-neutral-800 rounded-md p-8 md:p-12 shadow-2xl">
        <h1 className="text-3xl font-bold mb-6">
          {isSignUp ? 'Sign Up' : 'Sign In'}
        </h1>

        {error && (
          <div className="bg-[#e87c03] text-white text-sm rounded px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-[#333333] text-white placeholder-neutral-400 rounded px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-neutral-400"
          />

          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            className="w-full bg-[#333333] text-white placeholder-neutral-400 rounded px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-neutral-400"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#E50914] hover:bg-[#f6121d] disabled:opacity-60 text-white font-semibold py-3.5 rounded mt-2 transition cursor-pointer"
          >
            {submitting ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 text-neutral-400 text-sm">
          {isSignUp ? 'Already have an account?' : 'New to Netflix?'}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-white hover:underline font-medium ml-1 cursor-pointer"
          >
            {isSignUp ? 'Sign in now.' : 'Sign up now.'}
          </button>
        </div>
      </main>

      <footer className="text-center text-xs text-neutral-500 py-4">
        Full-Stack Portfolio Project • Powered by React, Node, Express & MongoDB
      </footer>
    </div>
  );
}