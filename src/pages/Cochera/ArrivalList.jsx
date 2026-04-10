import { useState } from 'react'
import { scoreColor } from '../../data/utils'

const IN_COCHERA = ['done', 'syncing', 'queued']

function statusIcon(st) {
  if (st === 'done')    return '✅'
  if (st === 'syncing') return '🔄'
  if (st === 'queued')  return '⏳'
  if (st === 'en_ruta') return '🚌'
  return '🚌'
}
function statusIconClass(st) {
  if (st === 'done')    return 'ba-icon-done'
  if (st === 'syncing') return 'ba-icon-sync'
  if (st === 'queued')  return 'ba-icon-alert'
  return 'ba-icon-wait'
}
function statusBadge(st) {
  if (st === 'done')    return <span className="ba-status bs-done">Datos descargados</span>
  if (st === 'syncing') return <span className="ba-status bs-sync">Sincronizando…</span>
  if (st === 'queued')  return <span className="ba-status bs-queued">En cola</span>
  if (st === 'en_ruta') return <span className="ba-status bs-ruta">En ruta</span>
  return <span className="ba-status bs-wait">Esperando</span>
}

export function ArrivalList({ buses, selectedId, onSelect }) {
  const [tab, setTab] = useState('cochera')

  const enCochera = buses.filter(b => IN_COCHERA.includes(b.status))
  const enRuta    = buses.filter(b => b.status === 'en_ruta')
  const visible   = tab === 'cochera' ? enCochera : enRuta

  return (
    <div className="arrival-panel">

      {/* ── Cabecera ── */}
      <div className="ap-head">
        <div className="ap-title">Vehículos en cochera</div>
        <div className="ap-live">
          <div className="ap-live-dot" />
          Escuchando llegadas
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="ap-tabs">
        <button
          className={`ap-tab${tab === 'cochera' ? ' ap-tab-active' : ''}`}
          onClick={() => setTab('cochera')}
        >
          En cochera
          <span className="ap-tab-count">{enCochera.length}</span>
        </button>
        <button
          className={`ap-tab${tab === 'ruta' ? ' ap-tab-active' : ''}`}
          onClick={() => setTab('ruta')}
        >
          En ruta
          <span className="ap-tab-count ap-tab-count-ruta">{enRuta.length}</span>
        </button>
      </div>

      {/* ── Lista ── */}
      <div className="arrival-panel-list">
        {visible.map((b, i) => {
          const globalIdx = buses.findIndex(x => x.id === b.id)
          const isDone = b.status === 'done'
          const sc = scoreColor(b.score)
          return (
            <div
              key={b.id}
              className={`bus-arrival${selectedId === b.id ? ' selected' : ''}${b.status === 'en_ruta' ? ' ba-ruta' : ''}`}
              onClick={() => b.status !== 'en_ruta' && onSelect(globalIdx)}
            >
              <div className={`ba-icon ${statusIconClass(b.status)}`}>
                {statusIcon(b.status)}
              </div>
              <div className="ba-info">
                <div className="ba-id">{b.id}</div>
                <div className="ba-line">{b.line}</div>
                <div className="ba-driver">{b.driver}</div>
                {statusBadge(b.status)}
              </div>
              <div className="ba-right">
                <div className="ba-time-label">{b.status === 'en_ruta' ? 'ETA' : 'Llegada'}</div>
                <div className="ba-time">{b.arrivalTime}</div>
                {isDone && (
                  <>
                    <div className="ba-score" style={{ color: sc }}>{b.score}</div>
                    <div className="ba-score-lbl">Score</div>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}
