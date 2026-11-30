import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, fmtDate } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AgencyDashboard() {
  const { token } = useAuth();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/agency/dashboard', { token }).then(setD).catch((e) => setError(e.message)); }, [token]);

  if (!d) return <p className="muted">{error || 'Loading…'}</p>;
  const t = d.totals;
  return (
    <>
      <div className="row between">
        <h2>Agency Dashboard</h2>
        <Link className="btn" to="/agency/packages/new">+ New package</Link>
      </div>
      <div className="stats">
        <div className="stat"><span>Revenue</span><b>{money(t.revenue)}</b></div>
        <div className="stat"><span>Active bookings</span><b>{t.bookings}</b></div>
        <div className="stat"><span>Seats sold</span><b>{t.seats}</b></div>
        <div className="stat"><span>Cancelled</span><b>{t.cancelled}</b></div>
        <div className="stat"><span>Packages</span><b>{t.packages}</b></div>
      </div>

      <h3>Per-package performance</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Package</th><th>Seats</th><th>Bookings</th><th>Cancelled</th><th>Revenue</th></tr></thead>
          <tbody>
            {d.breakdown.map((p) => (
              <tr key={p._id}>
                <td><Link to={`/packages/${p._id}`}>{p.title}</Link> {!p.isActive && <span className="badge cancelled">inactive</span>}</td>
                <td>{p.bookedSeats} / {p.seatLimit}</td>
                <td>{p.bookings}</td><td>{p.cancelled}</td><td>{money(p.revenue)}</td>
              </tr>
            ))}
            {d.breakdown.length === 0 && <tr><td colSpan="5" className="muted">No packages yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <h3>Recent bookings</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Traveller</th><th>Package</th><th>Seats</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {d.recent.map((b) => (
              <tr key={b._id}>
                <td>{fmtDate(b.createdAt)}</td>
                <td>{b.traveller?.name}<br /><span className="muted small">{b.traveller?.email}</span></td>
                <td>{b.package?.title}</td><td>{b.seats}</td><td>{money(b.totalPrice)}</td>
                <td><span className={`badge ${b.status}`}>{b.status}</span></td>
              </tr>
            ))}
            {d.recent.length === 0 && <tr><td colSpan="6" className="muted">No bookings yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
