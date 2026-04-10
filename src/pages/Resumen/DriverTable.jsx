import { scoreColor, statusBadgeClass, statusBadgeText, miniBarColor } from '../../data/utils'

function MiniBarCell({ value }) {
  return (
    <div className="mini-bar-cell">
      <div className="mini-bar-bg">
        <div className="mini-bar-fill" style={{ width: `${value}%`, background: miniBarColor(value) }} />
      </div>
      <span className="mini-bar-val">{value}</span>
    </div>
  )
}

export function DriverTable({ drivers }) {
  return (
    <div className="drv-table-wrap">
      <table className="drv-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Conductor</th>
            <th>Vehículo</th>
            <th>Ruta</th>
            <th>Score hoy</th>
            <th>Frenada</th>
            <th>Energía</th>
            <th>Tiempos</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {drivers.map(d => {
            const sc = scoreColor(d.score)
            const badgeCls = statusBadgeClass(d.st)
            const badgeTxt = statusBadgeText(d.st)
            return (
              <tr key={d.id}>
                <td style={{ fontFamily: "'DM Mono', monospace", fontWeight: 600, color: 'var(--text3)' }}>
                  {d.pos}
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{d.name}</div>
                  <div className="tbl-route">{d.years} años</div>
                </td>
                <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 11 }}>{d.id}</td>
                <td className="tbl-route">{d.route}</td>
                <td>
                  <div className="tbl-score" style={{ color: sc }}>{d.score}</div>
                </td>
                <td><MiniBarCell value={d.bars[0]} /></td>
                <td><MiniBarCell value={d.bars[1]} /></td>
                <td><MiniBarCell value={d.bars[2]} /></td>
                <td><span className={`tbl-badge ${badgeCls}`}>{badgeTxt}</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
