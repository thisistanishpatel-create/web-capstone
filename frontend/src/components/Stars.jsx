export default function Stars({ value = 0, count }) {
  const full = Math.round(value);
  return (
    <span className="stars" title={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= full ? 'on' : ''}>★</span>)}
      <span className="muted small"> {value ? value.toFixed(1) : 'No ratings'}{count !== undefined && value ? ` (${count})` : ''}</span>
    </span>
  );
}
