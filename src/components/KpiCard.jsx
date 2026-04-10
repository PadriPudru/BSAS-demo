export function KpiCard({ label, value, unit, note, noteType = '', accentClass = 'kc-aq' }) {
  return (
    <div className={`kc ${accentClass}`}>
      <div className="kc-lbl">{label}</div>
      <div className="kc-val">
        {value}
        {unit && <span className="kc-unit">{unit}</span>}
      </div>
      {note && <div className={`kc-note ${noteType}`}>{note}</div>}
    </div>
  )
}
