import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignIn = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    const result = await login(form.email, form.password);
    setSaving(false);
    if (!result.success) return setError(result.message);
    navigate(location.state?.from || (result.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Welcome back</p>
        <h1>Sign in</h1>
        <p className="muted">Use your Reels Review account.</p>
        {error && <p className="notice error" role="alert">{error}</p>}
        <label>Email<input type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label>Password<input type="password" autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label>
        <button className="button primary" disabled={saving}>{saving ? 'Signing in…' : 'Sign in'}</button>
        <p className="muted">New here? <Link to="/signup">Create a user account</Link>.</p>
        <p className="small muted">Administrators sign in here using the credentials provisioned by the administrator seed script.</p>
      </form>
    </section>
  );
};

export default SignIn;
