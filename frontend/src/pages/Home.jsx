import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import PackageCard from '../components/PackageCard';

const empty = { destination: '', minDuration: '', maxDuration: '', minPrice: '', maxPrice: '', sort: 'date' };

export default function Home() {
  const [filters, setFilters] = useState(empty);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (f, pg) => {
    setLoading(true); setError('');
    const qs = new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v !== '')), page: pg });
    try { setData(await api('/packages?' + qs)); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(filters, page); /* eslint-disable-next-line */ }, [page]);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const submit = (e) => { e.preventDefault(); setPage(1); load(filters, 1); };
  const reset = () => { setFilters(empty); setPage(1); load(empty, 1); };

  return (
    <>
      <section className="hero">
        <h1>Find your next adventure</h1>
        <p>Browse tour packages from trusted agencies and book in seconds.</p>
      </section>

      <form className="filters" onSubmit={submit}>
        <input placeholder="Destination (e.g. Goa)" value={filters.destination} onChange={set('destination')} />
        <input type="number" min="1" placeholder="Min days" value={filters.minDuration} onChange={set('minDuration')} />
        <input type="number" min="1" placeholder="Max days" value={filters.maxDuration} onChange={set('maxDuration')} />
        <input type="number" min="0" placeholder="Min budget ₹" value={filters.minPrice} onChange={set('minPrice')} />
        <input type="number" min="0" placeholder="Max budget ₹" value={filters.maxPrice} onChange={set('maxPrice')} />
        <select value={filters.sort} onChange={set('sort')}>
          <option value="date">Soonest</option>
          <option value="price_asc">Price: low → high</option>
          <option value="price_desc">Price: high → low</option>
          <option value="rating">Top rated</option>
        </select>
        <button className="btn">Search</button>
        <button type="button" className="btn btn-outline" onClick={reset}>Reset</button>
      </form>

      {error && <p className="alert">{error}</p>}
      {loading ? <p className="muted">Loading packages…</p> : (
        <>
          <p className="muted small">{data.total} package(s) found</p>
          <div className="grid">{data.items.map((p) => <PackageCard key={p._id} p={p} />)}</div>
          {data.items.length === 0 && <p className="muted">No packages match your search.</p>}
          {data.pages > 1 && (
            <div className="row center gap">
              <button className="btn btn-sm btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
              <span>Page {page} / {data.pages}</span>
              <button className="btn btn-sm btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
