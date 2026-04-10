import { useState } from 'react'
import { Topbar } from './components/Topbar'
import { Cochera } from './pages/Cochera/Cochera'
import { Resumen } from './pages/Resumen/Resumen'
import { Mantenimiento } from './pages/Mantenimiento/Mantenimiento'
import { Asignaciones } from './pages/Asignaciones/Asignaciones'
import { Mapa } from './pages/Mapa/Mapa'

const PAGES = {
  cochera:       <Cochera />,
  resumen:       <Resumen />,
  mantenimiento: <Mantenimiento />,
  asignaciones:  <Asignaciones />,
  mapa:          <Mapa />,
}

export function App() {
  const [activePage, setActivePage] = useState('cochera')

  return (
    <div className="shell">
      <Topbar activePage={activePage} onNavigate={setActivePage} />
      {/* Key forces remount on page change, giving each page fresh animation */}
      <div key={activePage} style={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {PAGES[activePage]}
      </div>
    </div>
  )
}
