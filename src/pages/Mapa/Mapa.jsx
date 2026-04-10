import { useState } from 'react'
import { LeafletMap } from './LeafletMap'
import { useFetch } from '../../api/useFetch'
import { scoreColor } from '../../data/utils'
import './mapa.css'

export function Mapa() {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [overlayData, setOverlayData] = useState(null)

  const { data: mapRoutes, loading } = useFetch('/api/map-routes')

  if (loading || !mapRoutes) return <div className="page" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}><div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>Cargando mapa...</div></div>

  const route = mapRoutes[selectedIdx]
  const sc = overlayData ? scoreColor(overlayData.score) : 'var(--aqua2)'

  return (
    <div className="page" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div className="mapa-shell" style={{ flex: 1 }}>
        <div className="mapa-sidebar">
          <div className="ms-section">Rutas de hoy</div>
          {mapRoutes.map((r, i) => (
            <div
              key={r.id}
              className={`ms-route${selectedIdx === i ? ' active' : ''}`}
              onClick={() => setSelectedIdx(i)}
            >
              <div className="ms-dot" style={{ background: r.color }} />
              <div className="ms-rinfo">
                <div className="ms-rname">{r.name}</div>
                <div className="ms-rsub">{r.driver} · {r.services} servicios</div>
              </div>
              <div className="ms-score-badge" style={{ color: scoreColor(r.score) }}>
                {r.score}
              </div>
            </div>
          ))}

          <div className="ms-section" style={{ marginTop: 8 }}>Puntos de riesgo</div>
          <div style={{ padding: '4px 16px' }}>
            {route.risks.length === 0 ? (
              <div style={{ fontSize: 10, color: 'var(--aqua2)' }}>✓ Sin puntos de riesgo</div>
            ) : route.risks.map((r, i) => (
              <div key={i} className="risk-item">
                <span style={{ color: 'var(--rust)' }}>⚠ </span>{r.desc}
              </div>
            ))}
          </div>
        </div>

        <div className="mapa-main">
          <LeafletMap route={route} onOverlayData={setOverlayData} />

          {overlayData && (
            <div className="map-overlay">
              <div className="mo-title">{overlayData.title}</div>
              <div className="mo-row"><span className="mo-key">Conductor</span><span className="mo-val">{overlayData.driver}</span></div>
              <div className="mo-row"><span className="mo-key">Score jornada</span><span className="mo-val" style={{ color: sc }}>{overlayData.score} / 100</span></div>
              <div className="mo-row"><span className="mo-key">Servicios</span><span className="mo-val">{overlayData.services} completados</span></div>
              <div className="mo-row"><span className="mo-key">Km recorridos</span><span className="mo-val">{overlayData.km} km</span></div>
              <div className="mo-row">
                <span className="mo-key">Frenadas bruscas</span>
                <span className="mo-val" style={{ color: overlayData.harsh > 5 ? 'var(--rust)' : overlayData.harsh > 2 ? 'var(--amber)' : '#3d8b3d' }}>
                  {overlayData.harsh} detectadas
                </span>
              </div>
              <div className="mo-row"><span className="mo-key">Frenadas moderadas</span><span className="mo-val">{overlayData.mod} detectadas</span></div>
            </div>
          )}

          <div className="map-legend">
            <div className="ml-row"><div className="ml-line" style={{ background: '#1ab4ca' }} />Ruta recorrida</div>
            <div className="ml-row"><div className="ml-dot" style={{ background: '#3d8b3d' }} />Frenada suave</div>
            <div className="ml-row"><div className="ml-dot" style={{ background: '#D4AE12' }} />Frenada moderada</div>
            <div className="ml-row"><div className="ml-dot" style={{ background: '#C04A2A' }} />Frenada brusca</div>
            <div className="ml-row"><div className="ml-dot" style={{ background: '#0A2A4A', border: '2px solid #1ab4ca' }} />Parada</div>
          </div>
        </div>
      </div>
    </div>
  )
}
