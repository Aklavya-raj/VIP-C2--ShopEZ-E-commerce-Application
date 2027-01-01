import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import AuthLayout from './AuthLayout';
import { Field, PasswordField } from './ui';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '818489161513-cg8gf6dvk9j1kj923jitnkgk5nq3tmsm.apps.googleusercontent.com';

const Login = () => {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || 'We couldn’t reach the server. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async ({ credential }) => {
    setError('');
    try {
      const { data } = await api.post('/auth/google', { credential });
      localStorage.setItem('shopez_user', JSON.stringify(data));
      window.location.href = '/';
    } catch (err) {
      const detail = err.response?.data?.detail || err.response?.data?.message || 'no response from the server';
      setError(`Google sign-in failed: ${detail}`);
    }
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthLayout title="Sign in">
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        <form onSubmit={handleSubmit}>
          <Field label="Email" id="email" type="email" autoComplete="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <PasswordField label="Password" id="password" autoComplete="current-password" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button type="submit" className="btn btn-lg btn-block" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <div className="auth-google">
          <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError('Google sign-in was cancelled or failed. Try again.')}
            useOneTap={false} theme="outline" size="large" text="continue_with" shape="pill" width="320" />
        </div>
        <p className="auth-alt">New here? <Link to="/register">Create an account</Link></p>
        {import.meta.env.DEV && <p className="auth-demo">To try the demo, use admin@shopez.com with the password admin123.</p>}
      </AuthLayout>
    </GoogleOAuthProvider>
  );
};

export default Login;
