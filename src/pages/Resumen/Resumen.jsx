import { KpiCard } from '../../components/KpiCard'
import { HistoryChart } from './HistoryChart'
import { RouteHeatmap } from './RouteHeatmap'
import { DriverTable } from './DriverTable'
import { useFetch } from '../../api/useFetch'
import './resumen.css'

export function Resumen() {
  const { data: drivers,      loading: l1 } = useFetch('/api/drivers')
  const { data: scoreHistory, loading: l2 } = useFetch('/api/score-history')
  const { data: heatmap,      loading: l3 } = useFetch('/api/route-heatmap')

  if (l1 || l2 || l3) return <div className="page"><div className="page-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>Cargando...</div></div>

  return (
    <div className="page">
      <div className="page-inner">
        <div className="pg-header">
          <div>
            <div className="pg-title">Resumen de jornada</div>
            <div className="pg-sub">
              Análisis consolidado · Turno 06:00–22:00 · 8 conductores · 42 servicios completados
            </div>
          </div>
          <div className="pg-badge badge-am">Datos de hoy</div>
        </div>

        <div className="kgrid">
          <KpiCard label="Score medio flota"        value="79.4" unit="/100" note="↑ Mejor que ayer (77.3)"        noteType="ok"  accentClass="kc-aq" />
          <KpiCard label="Frenadas bruscas"         value="38"              note="↓ -12 vs ayer · 8% del total"   noteType="w"   accentClass="kc-aq" />
          <KpiCard label="Desgaste medio pastillas" value="54"   unit="%"   note="3 vehículos por debajo del 25%" noteType="w"   accentClass="kc-am" />
          <KpiCard label="Alertas generadas"        value="7"               note="3 críticas requieren acción hoy" noteType="bad" accentClass="kc-rs" />
        </div>

        <div className="two-col">
          <div className="ch-box">
            <div className="ch-head">
              <div className="ch-title">Evolución del score — últimas 8 jornadas</div>
              <div className="ch-tag">HISTÓRICO</div>
            </div>
            <HistoryChart data={scoreHistory} />
          </div>
          <div className="ch-box">
            <div className="ch-head">
              <div className="ch-title">Intensidad de frenadas por ruta</div>
              <div className="ch-tag-aq">HOY</div>
            </div>
            <RouteHeatmap data={heatmap} />
          </div>
        </div>

        <DriverTable drivers={drivers} />
      </div>
    </div>
  )
}
