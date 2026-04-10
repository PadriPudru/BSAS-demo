export function RouteHeatmap({ data }) {
  return (
    <div className="route-hm">
      {data.map(r => (
        <div key={r.name} className="rhm-row">
          <div className="rhm-name">
            {r.name}<br />
            <span style={{ fontSize: 9, color: 'var(--text3)' }}>{r.sub}</span>
          </div>
          <div className="rhm-bar-wrap">
            <div className="rhm-bar-bg">
              <div className="rhm-bar-fill" style={{ width: `${r.pct}%`, background: r.col }} />
            </div>
          </div>
          <div className="rhm-val">{r.pct}%</div>
        </div>
      ))}
    </div>
  )
}
