import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api, money, fmtDate } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AgencyPackages() {
  const { token } = useAuth();
  const [items, setItems] = useState(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => api('/packages/mine', { token }).then(setItems).catch((e) => setMsg(e.message)), [token]);
  useEffect(() => { load(); }, [load]);

  const remove = async (id) => {
    if (!confirm('Delete this package?')) return;
    try { const r = await api(`/packages/${id}`, { method: 'DELETE', token }); setMsg(r.message); load(); }
    catch (e) { setMsg(e.message); }
  };

  if (!items) return <p className="muted">{msg || 'Loading…'}</p>;
  return (
    <>
      <div className="row between">
        <h2>My Packages</h2>
        <Link className="btn" to="/agency/packages/new">+ New package</Link>
      </div>
      {msg && <p className="success">{msg}</p>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Destination</th><th>Dates</th><th>Price</th><th>Seats</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p._id}>
                <td><Link to={`/packages/${p._id}`}>{p.title}</Link></td>
                <td>{p.destination}</td>
                <td>{fmtDate(p.startDate)} → {fmtDate(p.endDate)}</td>
                <td>{money(p.price)}</td>
                <td>{p.bookedSeats} / {p.seatLimit}</td>
                <td><span className={`badge ${p.isActive ? 'booked' : 'cancelled'}`}>{p.isActive ? 'active' : 'inactive'}</span></td>
                <td className="row gap">
                  <Link className="btn btn-sm btn-outline" to={`/agency/packages/${p._id}/edit`}>Edit</Link>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan="7" className="muted">You haven't published any packages yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
