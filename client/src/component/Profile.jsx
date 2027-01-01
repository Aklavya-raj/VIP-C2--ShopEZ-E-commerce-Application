import React, { useCallback, useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Field, Icon, LoadError, Loading, PasswordField } from './ui';

const KEYS = ['name', 'email', 'phone', 'address', 'city', 'postalCode', 'country'];
const toForm = (data) => ({ ...Object.fromEntries(KEYS.map((k) => [k, data[k] || ''])), password: '' });

const Profile = () => {
  const { updateUser } = useAuth();
  const [form, setForm] = useState(toForm({}));
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    api.get('/auth/profile')
      .then(({ data }) => { setForm(toForm(data)); setReady(true); })
      .catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const field = (key) => ({
    id: key, value: form[key], disabled: !ready,
    onChange: (e) => { setMessage(''); setDirty(true); setForm({ ...form, [key]: e.target.value }); },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    if (form.password && form.password.length < 6) { setError('Use at least 6 characters for the new password.'); return; }
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser({ name: data.name, email: data.email, role: data.role, token: data.token });
      setForm((f) => ({ ...f, password: '' }));
      setMessage('Changes saved');
      setDirty(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Your changes weren’t saved. Try again.');
    } finally {
      setSaving(false);
    }
  };

  if (failed) return <main className="page"><LoadError what="Your profile" retry={load} /></main>;
  if (!ready) return <Loading>Loading your profile</Loading>;

  return (
    <main className="page page-narrow">
      <div className="page-head"><h1>Your profile</h1></div>
      <form className="form form-sections" onSubmit={handleSubmit}>
        <fieldset>
          <legend>About you</legend>
          <div>
            <Field label="Full name" autoComplete="name" required {...field('name')} />
            <Field label="Email" type="email" autoComplete="email" required {...field('email')} />
            <Field label="Phone" type="tel" autoComplete="tel" {...field('phone')} />
          </div>
        </fieldset>
        <fieldset>
          <legend>Delivery address</legend>
          <div>
            <Field label="Street address" autoComplete="street-address" {...field('address')} />
            <div className="field-row">
              <Field label="City" autoComplete="address-level2" {...field('city')} />
              <Field label="Postal code" autoComplete="postal-code" {...field('postalCode')} />
            </div>
            <Field label="Country" autoComplete="country-name" {...field('country')} />
          </div>
        </fieldset>
        <fieldset>
          <legend>Password</legend>
          <div><PasswordField label="New password (leave blank to keep yours)" autoComplete="new-password" {...field('password')} /></div>
        </fieldset>
        <div className="form-end">
          {error && <p className="alert alert-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-lg" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
          <p className={`save-state ${message ? 'is-saved' : ''}`} role="status">{message ? <><Icon name="check" size={18} />{message}</> : dirty && !saving ? 'You have unsaved changes' : ''}</p>
        </div>
      </form>
    </main>
  );
};

export default Profile;
