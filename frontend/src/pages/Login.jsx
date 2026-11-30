import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const home = (role) => (role === 'agency' ? '/agency' : role === 'admin' ? '/admin' : '/');

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const u = await login(form.email, form.password);
      nav(loc.state?.from || home(u.role), { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h2>Login</h2>
      {error && <p className="alert">{error}</p>}
      <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
      <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
      <p className="small muted">New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
