import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, inputDate } from '../api';
import { useAuth } from '../context/AuthContext';

const blank = { title: '', destination: '', description: '', price: '', startDate: '', endDate: '', seatLimit: '', isActive: true, itinerary: [{ day: 1, title: '', description: '' }] };

export default function PackageForm() {
  const { id } = useParams();
  const { token } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/packages/${id}`).then((p) => setF({
      title: p.title, destination: p.destination, description: p.description, price: p.price,
      startDate: inputDate(p.startDate), endDate: inputDate(p.endDate), seatLimit: p.seatLimit,
      isActive: p.isActive, itinerary: p.itinerary?.length ? p.itinerary : blank.itinerary
    })).catch((e) => setError(e.message));
  }, [id]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setDay = (i, k, v) => setF({ ...f, itinerary: f.itinerary.map((d, idx) => (idx === i ? { ...d, [k]: v } : d)) });
  const addDay = () => setF({ ...f, itinerary: [...f.itinerary, { day: f.itinerary.length + 1, title: '', description: '' }] });
  const delDay = (i) => setF({ ...f, itinerary: f.itinerary.filter((_, idx) => idx !== i).map((d, idx) => ({ ...d, day: idx + 1 })) });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    const body = {
      ...f, price: Number(f.price), seatLimit: Number(f.seatLimit),
      itinerary: f.itinerary.filter((d) => d.title.trim()).map((d, i) => ({ ...d, day: i + 1 }))
    };
    try {
      await api(id ? `/packages/${id}` : '/packages', { method: id ? 'PUT' : 'POST', body, token });
      nav('/agency/packages');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{id ? 'Edit package' : 'New package'}</h2>
      {error && <p className="alert">{error}</p>}
      <div className="form-grid">
        <label>Title<input required value={f.title} onChange={set('title')} /></label>
        <label>Destination<input required value={f.destination} onChange={set('destination')} /></label>
        <label>Price per person (₹)<input type="number" min="0" required value={f.price} onChange={set('price')} /></label>
        <label>Seat limit<input type="number" min="1" required value={f.seatLimit} onChange={set('seatLimit')} /></label>
        <label>Start date<input type="date" required value={f.startDate} onChange={set('startDate')} /></label>
        <label>End date<input type="date" required value={f.endDate} onChange={set('endDate')} /></label>
      </div>
      <label>Description<textarea rows="4" required value={f.description} onChange={set('description')} /></label>
      <label className="row gap"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> Published (visible to travellers)</label>

      <h3>Itinerary</h3>
      {f.itinerary.map((d, i) => (
        <div key={i} className="itin-row">
          <b>Day {i + 1}</b>
          <input placeholder="Title" value={d.title} onChange={(e) => setDay(i, 'title', e.target.value)} />
          <input placeholder="Description" value={d.description} onChange={(e) => setDay(i, 'description', e.target.value)} />
          <button type="button" className="btn btn-sm btn-danger" onClick={() => delDay(i)}>✕</button>
        </div>
      ))}
      <button type="button" className="btn btn-sm btn-outline" onClick={addDay}>+ Add day</button>
      <hr />
      <div className="row gap">
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save package'}</button>
        <button type="button" className="btn btn-outline" onClick={() => nav(-1)}>Cancel</button>
      </div>
    </form>
  );
}
