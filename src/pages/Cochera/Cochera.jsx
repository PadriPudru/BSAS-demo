import { useState, useEffect } from 'react'
import { KpiCard } from '../../components/KpiCard'
import { ArrivalList } from './ArrivalList'
import { SyncPanel } from './SyncPanel'
import { LeafletMap } from '../Mapa/LeafletMap'
import { useFetch } from '../../api/useFetch'
import './cochera.css'

function MapPlaceholder({ icon, text }) {
  return (
    <div className="cochera-map-placeholder">
      <div className="cmp-icon">{icon}</div>
      <div className="cmp-text">{text}</div>
    </div>
  )
}

export function Cochera() {
  const { data: initialBuses, loading: loadingBuses } = useFetch('/api/buses')
  const { data: mapRoutes,    loading: loadingRoutes } = useFetch('/api/map-routes')

  const [buses,       setBuses]       = useState(null)
  const [selectedIdx, setSelectedIdx] = useState(null)

  useEffect(() => {
    if (!initialBuses) return
    setBuses(initialBuses)
    const idx = initialBuses.findIndex(b => b.status === 'syncing')
    if (idx >= 0) setTimeout(() => setSelectedIdx(idx), 800)
  }, [initialBuses])

  function handleSyncComplete(id) {
    setBuses(prev => prev.map(b => b.id === id ? { ...b, status: 'done' } : b))
  }

  if (loadingBuses || loadingRoutes || !buses) {
    return (
      <div className="page">
        <div className="page-inner" style={{ alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>
          Cargando...
        </div>
      </div>
    )
  }

  const selectedBus  = selectedIdx !== null ? buses[selectedIdx] : null
  const vehicleRoute = selectedBus && mapRoutes
    ? mapRoutes.find(r => r.driver === selectedBus.driver) ?? null
    : null

  const doneBuses   = buses.filter(b => b.status === 'done').length
  const totalAlerts = buses.filter(b => b.status === 'done').reduce((s, b) => s + b.alerts, 0)
  const totalKB     = buses.filter(b => b.status === 'done').reduce((s, b) => s + b.sizeKB, 0)

  return (
    <div className="cochera-page">
      <div className="cochera-inner">

        {/* Header */}
        <div className="pg-header">
          <div>
            <div className="pg-title">Descarga en cochera</div>
            <div className="pg-sub">
              Los vehículos sincronizan datos al llegar a base · Procesamiento automático al conectar
            </div>
          </div>
          <div className="pg-badge badge-aq">{doneBuses} de {buses.length} sincronizados</div>
        </div>

        {/* KPIs — se mantienen */}
        <div className="cochera-summary">
          <KpiCard label="Sincronizados hoy"  value={doneBuses}                   note={`de ${buses.length} vehículos en cochera`} noteType="ok" accentClass="kc-aq" />
          <KpiCard label="Score medio flota"  value="79.4"                        note="↑ +2.1 vs ayer"                           accentClass="kc-aq" />
          <KpiCard label="Alertas generadas"  value={totalAlerts}                 note="3 críticas · 4 preventivas"               noteType="w"  accentClass="kc-rs" />
          <KpiCard label="Datos descargados"  value={(totalKB / 1024).toFixed(1)} unit=" GB" note="312 servicios · 187k eventos"  noteType="ok" accentClass="kc-aq" />
        </div>

        {/* Layout 50/50 */}
        <div className="cochera-layout">

          {/* Izquierda — lista de vehículos */}
          <ArrivalList buses={buses} selectedId={selectedBus?.id} onSelect={setSelectedIdx} />

          {/* Derecha — specs + mapa */}
          <div className="cochera-right">
            <div className="cochera-sync-wrap">
              <SyncPanel bus={selectedBus} onSyncComplete={handleSyncComplete} />
            </div>

            <div className="cochera-map-wrap">
              {!selectedBus && (
                <MapPlaceholder icon="🗺️" text="Selecciona un vehículo para ver su ruta" />
              )}
              {selectedBus && !vehicleRoute && (
                <MapPlaceholder icon="📡" text={`Sin ruta registrada para ${selectedBus.driver}`} />
              )}
              {selectedBus && vehicleRoute && (
                <LeafletMap route={vehicleRoute} onOverlayData={null} />
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
