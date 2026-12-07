import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignUp = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setSaving(true);
    const result = await register(form.name, form.email, form.password, form.confirmPassword);
    setSaving(false);
    if (!result.success) return setError(result.message);
    navigate('/dashboard', { replace: true });
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Join the audience</p>
        <h1>Create an account</h1>
        <p className="muted">New registrations receive the normal user role.</p>
        {error && <p className="notice error" role="alert">{error}</p>}
        <label>Full name<input autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength="100" required /></label>
        <label>Email<input type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label>Password<input type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength="8" required /></label>
        <label>Confirm password<input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} minLength="8" required /></label>
        <button className="button primary" disabled={saving}>{saving ? 'Creating account…' : 'Create account'}</button>
        <p className="muted">Already registered? <Link to="/signin">Sign in</Link>.</p>
      </form>
    </section>
  );
};

export default SignUp;
