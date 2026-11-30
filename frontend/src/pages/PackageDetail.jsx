import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, money, fmtDate } from '../api';
import { useAuth } from '../context/AuthContext';
import Stars from '../components/Stars';

export default function PackageDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const nav = useNavigate();
  const [pkg, setPkg] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [seats, setSeats] = useState(1);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [rv, setRv] = useState({ rating: 5, comment: '' });
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([api(`/packages/${id}`), api(`/packages/${id}/reviews`)]);
      setPkg(p); setReviews(r);
    } catch (e) { setError(e.message); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const book = async () => {
    if (!user) return nav('/login', { state: { from: `/packages/${id}` } });
    setMsg({ type: '', text: '' });
    try {
      await api('/bookings', { method: 'POST', token, body: { packageId: id, seats: Number(seats) } });
      setMsg({ type: 'ok', text: 'Booking confirmed! See it under My Bookings.' });
      load();
    } catch (e) { setMsg({ type: 'err', text: e.message }); }
  };

  const submitReview = async (e) => {
    e.preventDefault(); setMsg({ type: '', text: '' });
    try {
      await api(`/packages/${id}/reviews`, { method: 'POST', token, body: rv });
      setMsg({ type: 'ok', text: 'Review saved.' }); setRv({ rating: 5, comment: '' }); load();
    } catch (e) { setMsg({ type: 'err', text: e.message }); }
  };

  const delReview = async (rid) => {
    try { await api(`/reviews/${rid}`, { method: 'DELETE', token }); load(); }
    catch (e) { setMsg({ type: 'err', text: e.message }); }
  };

  if (error) return <p className="alert">{error}</p>;
  if (!pkg) return <p className="muted">Loading…</p>;
  const started = new Date(pkg.startDate) <= new Date();
  const canBook = pkg.isActive && !started && pkg.seatsLeft > 0;

  return (
    <div className="detail">
      <div>
        <h1>{pkg.title}</h1>
        <p className="muted">📍 {pkg.destination} · by {pkg.agency?.agencyName || pkg.agency?.name}</p>
        <Stars value={pkg.avgRating} count={pkg.reviewCount} />
        <p>{pkg.description}</p>

        <h3>Itinerary</h3>
        {pkg.itinerary?.length ? (
          <ol className="timeline">
            {pkg.itinerary.map((d) => (
              <li key={d.day}><b>Day {d.day}: {d.title}</b><br /><span className="muted">{d.description}</span></li>
            ))}
          </ol>
        ) : <p className="muted">Itinerary not provided.</p>}

        <h3>Reviews</h3>
        {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r._id} className="review">
            <div className="row between">
              <b>{r.user?.name || 'Traveller'}</b>
              <Stars value={r.rating} />
            </div>
            <p>{r.comment}</p>
            {user && (user.role === 'admin' || user.id === r.user?._id) &&
              <button className="btn btn-sm btn-outline" onClick={() => delReview(r._id)}>Delete</button>}
          </div>
        ))}

        {user?.role === 'traveller' && (
          <form className="panel" onSubmit={submitReview}>
            <h4>Write a review</h4>
            <p className="small muted">Only travellers with an active booking can review.</p>
            <label>Rating
              <select value={rv.rating} onChange={(e) => setRv({ ...rv, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
              </select>
            </label>
            <label>Comment<textarea rows="3" value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} /></label>
            <button className="btn btn-sm">Submit review</button>
          </form>
        )}
      </div>

      <aside className="panel sticky">
        <div className="price big">{money(pkg.price)} <span className="muted small">/ person</span></div>
        <p>📅 {fmtDate(pkg.startDate)} → {fmtDate(pkg.endDate)} ({pkg.duration} days)</p>
        <p>🪑 {pkg.seatsLeft} of {pkg.seatLimit} seats left</p>
        {msg.text && <p className={msg.type === 'ok' ? 'success' : 'alert'}>{msg.text}</p>}
        {(!user || user.role === 'traveller') ? (
          canBook ? (
            <>
              <label>Seats<input type="number" min="1" max={pkg.seatsLeft} value={seats} onChange={(e) => setSeats(e.target.value)} /></label>
              <p>Total: <b>{money(seats * pkg.price)}</b></p>
              <button className="btn block" onClick={book}>{user ? 'Book now' : 'Login to book'}</button>
            </>
          ) : <p className="alert">{started ? 'This tour has already started.' : pkg.seatsLeft <= 0 ? 'Sold out.' : 'Not available.'}</p>
        ) : <p className="muted small">Only travellers can book packages.</p>}
        {user?.role === 'agency' && String(pkg.agency?._id) === user.id &&
          <Link className="btn btn-outline block" to={`/agency/packages/${pkg._id}/edit`}>Edit package</Link>}
      </aside>
    </div>
  );
}
