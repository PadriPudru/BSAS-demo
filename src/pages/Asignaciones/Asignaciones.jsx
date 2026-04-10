import { DriverProposal } from './DriverProposal'
import { useFetch } from '../../api/useFetch'
import './asignaciones.css'

export function Asignaciones() {
  const { data: proposals,     loading: l1 } = useFetch('/api/proposals')
  const { data: routeProfiles, loading: l2 } = useFetch('/api/route-profiles')

  if (l1 || l2) return <div className="page"><div className="page-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>Cargando...</div></div>

  return (
    <div className="page">
      <div className="page-inner">
        <div className="pg-header">
          <div>
            <div className="pg-title">Propuestas para mañana</div>
            <div className="pg-sub">
              Generadas con datos de hoy · Motor de matching activo · El jefe de tráfico decide
            </div>
          </div>
          <div className="pg-badge badge-aq">🎯 Listas para validar</div>
        </div>

        <div className="impact-banner">
          <div className="ib-stat"><div className="ib-stat-val">↓18%</div><div className="ib-stat-lbl">Desgaste proyectado</div><div className="ib-stat-note">Aplicando todas las propuestas</div></div>
          <div className="ib-stat"><div className="ib-stat-val">↓12%</div><div className="ib-stat-lbl">Consumo energético</div><div className="ib-stat-note">Conductores eficientes en rutas largas</div></div>
          <div className="ib-stat"><div className="ib-stat-val">+8pts</div><div className="ib-stat-lbl">Score medio flota</div><div className="ib-stat-note">Mejora estimada en 60 días</div></div>
          <div className="ib-stat"><div className="ib-stat-val">€28k</div><div className="ib-stat-lbl">Ahorro anual estimado</div><div className="ib-stat-note">Mantenimiento + combustible</div></div>
        </div>

        <div>
          <span className="assign-section-title">Propuestas por conductor</span>
          <span className="assign-section-sub">Basadas en datos de la jornada de hoy</span>
        </div>

        <div className="assign-grid">
          {proposals.map((p, i) => <DriverProposal key={i} proposal={p} />)}
        </div>

        <div>
          <span className="assign-section-title">Perfil de exigencia por ruta</span>
          <span className="assign-section-sub">Calculado desde historial de sensores</span>
        </div>

        <div className="assign-grid-3">
          {routeProfiles.map((r, i) => (
            <div key={i} className="route-card">
              <div className="rc-head">
                <div>
                  <div className="rc-name">{r.name}</div>
                  <div className="rc-meta">{r.meta}</div>
                </div>
                <span className={`route-tag ${r.tagClass}`}>{r.tag}</span>
              </div>
              <div className="rc-stats">
                {r.stats.map((s, j) => (
                  <div key={j} className="rc-stat">
                    <div className="rc-stat-val" style={{ color: s.valColor || 'var(--text)' }}>{s.val}</div>
                    <div className="rc-stat-lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>
              <div className="rc-drivers">
                <div className="rc-dl">Conductores · Compatibilidad</div>
                {r.drivers.map((d, j) => (
                  <div key={j} className="rc-driver-row">
                    <div className={`bdot ${d.dot}`} />
                    <div className="rcd-name">{d.name}</div>
                    <div className="rcd-compat" style={{ color: d.compatColor }}>{d.compat}</div>
                    <span className={`rcd-badge ${d.badge}`}>{d.badgeTxt}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
