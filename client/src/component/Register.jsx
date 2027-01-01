import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from './AuthLayout';
import { Field, PasswordField } from './ui';

const STRENGTH = ['', 'Too short: use at least 6 characters', 'Fair: longer is safer', 'Good length'];

const Register = () => {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const length = form.password.length;
  const strength = length === 0 ? 0 : length < 6 ? 1 : length < 10 ? 2 : 3;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (length < 6) { setError('Use at least 6 characters for your password.'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || 'We couldn’t reach the server. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const field = (key) => ({ id: key, required: true, value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  return (
    <AuthLayout title="Create an account">
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <Field label="Full name" autoComplete="name" {...field('name')} />
        <Field label="Email" type="email" autoComplete="email" {...field('email')} />
        <PasswordField label="Password" autoComplete="new-password" aria-describedby="strength" {...field('password')} />
        <div className={`strength strength-${strength}`}><i /><span id="strength">{STRENGTH[strength] || 'At least 6 characters'}</span></div>
        <button type="submit" className="btn btn-lg btn-block" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="auth-alt">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
};

export default Register;
