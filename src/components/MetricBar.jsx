import { scoreFillClass, scoreColor } from '../data/utils'

export function MetricBar({ label, value, max = 100 }) {
  const pct = Math.round((value / max) * 100)
  const fillClass = scoreFillClass(value)
  const color = scoreColor(value)

  return (
    <div className="metric-bar">
      <div className="metric-bar-hd">
        <span>{label}</span>
        <b style={{ color }}>{value}/100</b>
      </div>
      <div className="metric-bar-track">
        <div
          className={`metric-bar-fill ${fillClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
