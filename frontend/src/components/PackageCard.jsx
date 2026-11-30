import { Link } from 'react-router-dom';
import Stars from './Stars';
import { money, fmtDate } from '../api';

export default function PackageCard({ p }) {
  return (
    <div className="card">
      <div className="card-banner">{p.destination}</div>
      <div className="card-body">
        <h3>{p.title}</h3>
        <p className="muted small">by {p.agencyName}</p>
        <Stars value={p.avgRating} count={p.reviewCount} />
        <p className="small">📅 {fmtDate(p.startDate)} · {p.duration} day(s)</p>
        <p className="small">🪑 {p.seatsLeft > 0 ? `${p.seatsLeft} seats left` : <b className="danger">Sold out</b>}</p>
        <div className="row between">
          <span className="price">{money(p.price)}</span>
          <Link className="btn btn-sm" to={`/packages/${p._id}`}>View</Link>
        </div>
      </div>
    </div>
  );
}
