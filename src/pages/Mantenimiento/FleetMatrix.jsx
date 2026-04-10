export function FleetMatrix({ statuses, scores }) {
  return (
    <div className="matrix-card">
      <div className="matrix-title">
        Estado de salud — Flota completa (42 vehículos) · Tras descarga de hoy
      </div>
      <div className="matrix-grid">
        {statuses.map((st, i) => {
          const sc = scores[i]
          const cls = st === 'ok' ? 'mx-ok' : st === 'warn' ? 'mx-warn' : st === 'bad' ? 'mx-bad' : 'mx-off'
          const id = 'GG-' + String(1000 + i * 13).padStart(4, '0')
          return (
            <div key={i} className={`mx-cell ${cls}`} title={`${id} · Score: ${sc || '—'}`}>
              <div className="mx-id">{id.slice(3)}</div>
              <div className="mx-sc">{sc || '—'}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
