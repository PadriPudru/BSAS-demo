import { useState, useEffect, useRef } from 'react'
import { MetricBar } from '../../components/MetricBar'
import { scoreColor } from '../../data/utils'

const metricLabels = [
  'Suavidad frenada',
  'Eficiencia energética',
  'Cumplimiento tiempos',
  'Compatib. ruta',
]

const SYNC_LABELS = [
  'Descargando datos CAN Bus...',
  'Procesando eventos de frenada...',
  'Calculando Safety Score...',
  'Generando alertas de mantenimiento...',
  'Sincronización completa ✓',
]

function useCountUp(target, running) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!running || !target) return
    setVal(0)
    let v = 0
    const iv = setInterval(() => {
      v = Math.min(target, v + 3)
      setVal(v)
      if (v >= target) clearInterval(iv)
    }, 30)
    return () => clearInterval(iv)
  }, [target, running])
  return val
}

export function SyncPanel({ bus, onSyncComplete }) {
  const [progress, setProgress] = useState(0)
  const [syncLabel, setSyncLabel] = useState(SYNC_LABELS[0])
  const [synced, setSynced] = useState(false)
  const intervalRef = useRef(null)

  const displayScore = useCountUp(bus?.score, synced)

  // Run sync animation when bus is in 'syncing' state
  useEffect(() => {
    if (!bus || bus.status !== 'syncing') {
      if (bus?.status === 'done') setSynced(true)
      return
    }
    setSynced(false)
    setProgress(0)
    let pct = 0
    intervalRef.current = setInterval(() => {
      pct = Math.min(100, pct + (2 + Math.random() * 4))
      setProgress(pct)
      const step = Math.floor(pct / 25)
      if (step < SYNC_LABELS.length) setSyncLabel(SYNC_LABELS[step])
      if (pct >= 100) {
        clearInterval(intervalRef.current)
        setTimeout(() => {
          setSynced(true)
          onSyncComplete?.(bus.id)
        }, 600)
      }
    }, 80)
    return () => clearInterval(intervalRef.current)
  }, [bus?.id, bus?.status])

  if (!bus) {
    return (
      <div className="reveal-panel">
        <div className="reveal-empty">
          <div className="re-icon">🚌</div>
          <div className="re-text">Selecciona un vehículo de la lista<br />para ver los datos descargados</div>
        </div>
      </div>
    )
  }

  const isDone = bus.status === 'done' || synced
  const isSyncing = bus.status === 'syncing' && !synced
  const isQueued = bus.status === 'queued'
  const kb = Math.round((progress / 100) * bus.sizeKB)
  const delta = parseInt(bus.delta)
  const sc = scoreColor(bus.score)

  return (
    <div className="reveal-panel">
      {/* Header */}
      <div className="rp-head">
        <div className="rp-head-id">{bus.id}</div>
        <div className="rp-head-title">{bus.line}</div>
        <div className="rp-head-sub">
          Conductor: {bus.driver} · Llegada: {bus.arrivalTime} · {bus.services} servicios
        </div>
      </div>

      {/* Sync animation */}
      {isSyncing && (
        <div className="sync-anim">
          <div className="sa-label">
            <div className="sa-spin" />
            <span>{syncLabel}</span>
          </div>
          <div className="sa-bar">
            <div className="sa-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="sa-bytes">{kb} KB / {bus.sizeKB} KB</div>
        </div>
      )}

      {/* Queued */}
      {isQueued && (
        <div className="reveal-empty">
          <div className="re-icon">⏳</div>
          <div className="re-text">Vehículo en cola · Llegará a cochera en breve</div>
        </div>
      )}

      {/* Data revealed after sync */}
      {isDone && (
        <>
          <div className="rp-score-row">
            <div>
              <div className="rp-score-big" style={{ color: sc }}>
                {displayScore}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text3)', marginTop: 4 }}>
                Safety Score jornada
              </div>
            </div>
            <div className="rp-score-info">
              <div className="rp-score-lbl">vs. ayer</div>
              <div className="rp-score-delta" style={{ color: delta > 0 ? '#3d8b3d' : delta < 0 ? 'var(--rust)' : 'var(--text3)' }}>
                {delta > 0 ? '↑ +' : delta < 0 ? '↓ ' : ''}{bus.delta} pts
              </div>
              <div style={{ marginTop: 8 }}>
                <div className="rp-score-lbl">Servicios</div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 14, fontWeight: 500, color: 'var(--text)', marginTop: 2 }}>
                  {bus.services} completados
                </div>
              </div>
            </div>
          </div>

          <div className="rp-metrics">
            {bus.metrics.map((v, i) => (
              <MetricBar key={i} label={metricLabels[i]} value={v} />
            ))}
          </div>

          {bus.events.length > 0 && (
            <div className="rp-events">
              <div className="rp-ev-title">Eventos destacados</div>
              {bus.events.map((ev, i) => (
                <div key={i} className="rp-ev">
                  <div className="rp-ev-pip" style={{ background: ev.c }} />
                  <div className="rp-ev-t">{ev.t}</div>
                  <div className="rp-ev-msg">{ev.m}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
