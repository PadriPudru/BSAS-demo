import { useState, useEffect } from 'react'
import { padTime } from '../data/utils'

const PAGES = [
  { id: 'cochera',       icon: '🚌', label: 'Cochera' },
  { id: 'resumen',       icon: '📊', label: 'Resumen jornada' },
  { id: 'mantenimiento', icon: '🔧', label: 'Mantenimiento' },
  { id: 'asignaciones',  icon: '🎯', label: 'Asignaciones' },
  { id: 'mapa',          icon: '🗺️', label: 'Mapa de rutas' },
]

export function Topbar({ activePage, onNavigate }) {
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    function tick() {
      const n = new Date()
      setTime([n.getHours(), n.getMinutes(), n.getSeconds()].map(padTime).join(':'))
      setDate(n.toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' }).replace('.', ' '))
    }
    tick()
    const iv = setInterval(tick, 1000)
    return () => clearInterval(iv)
  }, [])

  return (
    <div className="topbar">
      <div className="topbar-logo">BSAS <em>·</em> Guaguas Global</div>
      <div className="topbar-divider" />
      <div className="topbar-pill pill-sync">
        <span className="pill-sync-dot" />
        COCHERA ACTIVA
      </div>
      <div className="topbar-pill pill-label">42 vehículos</div>

      <nav className="nav-tabs">
        {PAGES.map(p => (
          <div
            key={p.id}
            className={`nav-tab${activePage === p.id ? ' active' : ''}`}
            onClick={() => onNavigate(p.id)}
          >
            <span>{p.icon}</span>
            <span className="tab-text">{p.label}</span>
          </div>
        ))}
      </nav>

      <div className="topbar-right">
        <div className="topbar-date">{date}</div>
        <div className="topbar-clock">{time}</div>
      </div>
    </div>
  )
}
