import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'traveller', agencyName: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const u = await register(form);
      nav(u.role === 'agency' ? '/agency' : '/', { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h2>Create account</h2>
      {error && <p className="alert">{error}</p>}
      <label>I am a
        <select value={form.role} onChange={set('role')}>
          <option value="traveller">Traveller</option>
          <option value="agency">Travel agency</option>
        </select>
      </label>
      <label>Full name<input required value={form.name} onChange={set('name')} /></label>
      {form.role === 'agency' && <label>Agency name<input value={form.agencyName} onChange={set('agencyName')} /></label>}
      <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
      <label>Password (min 6)<input type="password" minLength="6" required value={form.password} onChange={set('password')} /></label>
      <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      <p className="small muted">Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
