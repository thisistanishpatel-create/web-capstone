import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api, money, fmtDate } from '../api';
import { useAuth } from '../context/AuthContext';

export default function MyBookings() {
  const { token } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => api('/bookings/mine', { token }).then(setItems).catch((e) => setError(e.message)), [token]);
  useEffect(() => { load(); }, [load]);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try { await api(`/bookings/${id}/cancel`, { method: 'PATCH', token }); load(); }
    catch (e) { setError(e.message); }
  };

  if (!items) return <p className="muted">{error || 'Loading…'}</p>;
  return (
    <>
      <h2>My Bookings</h2>
      {error && <p className="alert">{error}</p>}
      {items.length === 0 && <p className="muted">No bookings yet. <Link to="/">Explore packages</Link></p>}
      <div className="table-wrap">
        {items.length > 0 && (
          <table>
            <thead><tr><th>Package</th><th>Dates</th><th>Seats</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {items.map((b) => (
                <tr key={b._id}>
                  <td>{b.package ? <Link to={`/packages/${b.package._id}`}>{b.package.title}</Link> : 'Removed package'}</td>
                  <td>{b.package && `${fmtDate(b.package.startDate)} (${b.package.duration}d)`}</td>
                  <td>{b.seats}</td>
                  <td>{money(b.totalPrice)}</td>
                  <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                  <td>{b.status === 'booked' && <button className="btn btn-sm btn-danger" onClick={() => cancel(b._id)}>Cancel</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
