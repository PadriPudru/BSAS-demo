import { KpiCard } from '../../components/KpiCard'
import { FleetMatrix } from './FleetMatrix'
import { CostChart } from './CostChart'
import { useFetch } from '../../api/useFetch'
import './mantenimiento.css'

function MaintItem({ color, name, bus, pct, km }) {
  return (
    <div className="maint-item">
      <div className="mi-dot" style={{ background: color }} />
      <div className="mi-info">
        <div className="mi-name">{name}</div>
        <div className="mi-bus">{bus}</div>
        <div className="mi-bar-wrap">
          <div className="mi-bar-track">
            <div className="mi-bar-fill" style={{ width: `${pct}%`, background: color }} />
          </div>
        </div>
      </div>
      <div className="mi-km" style={{ color }}>
        {km}<br /><span style={{ fontSize: 9, color: 'var(--text3)' }}>restantes</span>
      </div>
    </div>
  )
}

export function Mantenimiento() {
  const { data: items,    loading: l1 } = useFetch('/api/maint-items')
  const { data: statuses, loading: l2 } = useFetch('/api/maint-statuses')
  const { data: scores,   loading: l3 } = useFetch('/api/maint-scores')

  if (l1 || l2 || l3) return <div className="page"><div className="page-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>Cargando...</div></div>

  return (
    <div className="page">
      <div className="page-inner">
        <div className="pg-header">
          <div>
            <div className="pg-title">Predicción de mantenimiento</div>
            <div className="pg-sub">
              Generado tras la descarga de hoy · Actualizado automáticamente con datos del servicio
            </div>
          </div>
          <div className="pg-badge badge-am">Generado esta noche</div>
        </div>

        <div className="maint-summary">
          <div className="ms-card">
            <div className="ms-icon">🔴</div>
            <div className="ms-val" style={{ color: 'var(--rust)' }}>{items.urgent.length}</div>
            <div className="ms-lbl">Intervención urgente</div>
            <div className="ms-note">Antes del próximo servicio</div>
          </div>
          <div className="ms-card">
            <div className="ms-icon">🟡</div>
            <div className="ms-val" style={{ color: 'var(--amber)' }}>{items.planned.length}</div>
            <div className="ms-lbl">Programar revisión</div>
            <div className="ms-note">En los próximos 30 días</div>
          </div>
          <div className="ms-card">
            <div className="ms-icon">🟢</div>
            <div className="ms-val" style={{ color: 'var(--aqua2)' }}>31</div>
            <div className="ms-lbl">Estado óptimo</div>
            <div className="ms-note">Sin intervención inmediata</div>
          </div>
          <div className="ms-card">
            <div className="ms-icon">💶</div>
            <div className="ms-val" style={{ color: 'var(--ocean)' }}>€42k</div>
            <div className="ms-lbl">Ahorro proyectado</div>
            <div className="ms-note">vs. mantenimiento correctivo</div>
          </div>
        </div>

        <div className="urgency-grid">
          <div className="urg-card">
            <div className="urg-title">
              Intervenciones urgentes
              <span className="urg-tag ut-crit">ANTES DE MAÑANA</span>
            </div>
            {items.urgent.map((item, i) => (
              <MaintItem key={i} color={item.color} name={item.name} bus={item.bus} pct={item.pct} km={item.km} />
            ))}
          </div>
          <div className="urg-card">
            <div className="urg-title">
              Próximas 4 semanas
              <span className="urg-tag ut-warn">PLANIFICAR</span>
            </div>
            {items.planned.map((item, i) => (
              <MaintItem key={i} color={item.color} name={item.name} bus={item.bus} pct={item.pct} km={item.km} />
            ))}
          </div>
        </div>

        <FleetMatrix statuses={statuses} scores={scores} />
        <CostChart />
      </div>
    </div>
  )
}
