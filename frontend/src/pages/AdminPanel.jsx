import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api, money, fmtDate } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminPanel() {
  const { token, user: me } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pkgs, setPkgs] = useState([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, u, p] = await Promise.all([api('/admin/stats', { token }), api('/admin/users', { token }), api('/admin/packages', { token })]);
      setStats(s); setUsers(u); setPkgs(p);
    } catch (e) { setMsg(e.message); }
  }, [token]);
  useEffect(() => { load(); }, [load]);

  const delUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try { await api(`/admin/users/${id}`, { method: 'DELETE', token }); load(); } catch (e) { setMsg(e.message); }
  };
  const delPkg = async (id) => {
    if (!confirm('Delete / deactivate this package?')) return;
    try { const r = await api(`/packages/${id}`, { method: 'DELETE', token }); setMsg(r.message); load(); } catch (e) { setMsg(e.message); }
  };

  if (!stats) return <p className="muted">{msg || 'Loading…'}</p>;
  return (
    <>
      <h2>Admin Panel</h2>
      {msg && <p className="alert">{msg}</p>}
      <div className="stats">
        <div className="stat"><span>Users</span><b>{stats.users}</b></div>
        <div className="stat"><span>Packages</span><b>{stats.packages}</b></div>
        <div className="stat"><span>Bookings</span><b>{stats.bookings}</b></div>
        <div className="stat"><span>Reviews</span><b>{stats.reviews}</b></div>
        <div className="stat"><span>Platform revenue</span><b>{money(stats.revenue)}</b></div>
      </div>

      <h3>Users</h3>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u._id}>
            <td>{u.name}</td><td>{u.email}</td><td><span className="badge booked">{u.role}</span></td><td>{fmtDate(u.createdAt)}</td>
            <td>{u.role !== 'admin' && u._id !== me.id && <button className="btn btn-sm btn-danger" onClick={() => delUser(u._id)}>Delete</button>}</td>
          </tr>))}
        </tbody></table></div>

      <h3>All packages</h3>
      <div className="table-wrap"><table>
        <thead><tr><th>Title</th><th>Agency</th><th>Price</th><th>Seats</th><th>Status</th><th></th></tr></thead>
        <tbody>{pkgs.map((p) => (
          <tr key={p._id}>
            <td><Link to={`/packages/${p._id}`}>{p.title}</Link></td>
            <td>{p.agency?.agencyName || p.agency?.name}</td><td>{money(p.price)}</td><td>{p.bookedSeats} / {p.seatLimit}</td>
            <td><span className={`badge ${p.isActive ? 'booked' : 'cancelled'}`}>{p.isActive ? 'active' : 'inactive'}</span></td>
            <td><button className="btn btn-sm btn-danger" onClick={() => delPkg(p._id)}>Remove</button></td>
          </tr>))}
        </tbody></table></div>
    </>
  );
}
