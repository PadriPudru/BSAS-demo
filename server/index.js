const express = require('express')
const cors = require('cors')
const path = require('path')
const db = require('./db')

const app = express()
app.use(cors())
app.use(express.json())

// ─── Servir el build de Vite en producción ────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../dist')
  app.use(express.static(distPath))
}

// ─── Buses ────────────────────────────────────────────────────────────────────

app.get('/api/buses', (req, res) => {
  const buses = db.prepare('SELECT * FROM buses ORDER BY rowid').all()
  const getEvents = db.prepare(
    'SELECT t, color, message FROM bus_events WHERE bus_id = ? ORDER BY rowid'
  )
  const result = buses.map(b => ({
    ...b,
    arrivalTime: b.arrival_time,
    sizeKB: b.size_kb,
    metrics: JSON.parse(b.metrics),
    events: getEvents.all(b.id).map(e => ({ t: e.t, c: e.color, m: e.message })),
  }))
  res.json(result)
})

// ─── Drivers ──────────────────────────────────────────────────────────────────

app.get('/api/drivers', (req, res) => {
  const rows = db.prepare('SELECT * FROM drivers ORDER BY pos').all()
  const result = rows.map(d => ({
    pos: d.pos, name: d.name, id: d.bus_id, route: d.route,
    years: d.years, score: d.score, bars: JSON.parse(d.bars), st: d.status,
  }))
  res.json(result)
})

app.get('/api/score-history', (req, res) => {
  const rows = db.prepare('SELECT value FROM score_history ORDER BY idx').all()
  res.json(rows.map(r => r.value))
})

app.get('/api/route-heatmap', (req, res) => {
  const rows = db.prepare('SELECT name, sub, pct, col FROM route_heatmap ORDER BY id').all()
  res.json(rows)
})

app.get('/api/driver-profiles', (req, res) => {
  const rows = db.prepare('SELECT * FROM driver_profiles').all()
  const result = {}
  for (const r of rows) {
    result[r.bus_id] = {
      name: r.name, meta: r.meta, score: r.score, st: r.status,
      bars: JSON.parse(r.bars),
    }
  }
  res.json(result)
})

// ─── Map routes ───────────────────────────────────────────────────────────────

app.get('/api/map-routes', (req, res) => {
  const routes = db.prepare('SELECT * FROM map_routes ORDER BY rowid').all()
  const getRisks = db.prepare(
    'SELECT lat, lng, description FROM map_risks WHERE route_id = ? ORDER BY rowid'
  )
  const result = routes.map(r => ({
    id: r.id, name: r.name, driver: r.driver, score: r.score,
    services: r.services, km: r.km, harsh: r.harsh, mod: r.mod, color: r.color,
    stops: JSON.parse(r.stops),
    stopNames: JSON.parse(r.stop_names),
    harshPoints: JSON.parse(r.harsh_points),
    modPoints: JSON.parse(r.mod_points),
    center: JSON.parse(r.center),
    zoom: r.zoom,
    geometry: r.geometry ? JSON.parse(r.geometry) : null,
    risks: getRisks.all(r.id).map(risk => ({
      loc: [risk.lat, risk.lng],
      desc: risk.description,
    })),
  }))
  res.json(result)
})

// ─── Maintenance ──────────────────────────────────────────────────────────────

app.get('/api/maint-items', (req, res) => {
  const rows = db.prepare('SELECT * FROM maint_items ORDER BY id').all()
  res.json({
    urgent:  rows.filter(r => r.urgency === 'urgent'),
    planned: rows.filter(r => r.urgency === 'planned'),
  })
})

app.get('/api/maint-statuses', (req, res) => {
  const rows = db.prepare('SELECT status FROM maint_statuses ORDER BY idx').all()
  res.json(rows.map(r => r.status))
})

app.get('/api/maint-scores', (req, res) => {
  const rows = db.prepare('SELECT score FROM maint_scores ORDER BY idx').all()
  res.json(rows.map(r => r.score))
})

// ─── Assignments ──────────────────────────────────────────────────────────────

app.get('/api/proposals', (req, res) => {
  const rows = db.prepare('SELECT * FROM proposals ORDER BY id').all()
  const result = rows.map(p => ({
    avatar: p.avatar, name: p.name, meta: p.meta,
    score: p.score, scoreColor: p.score_color,
    behaviours: JSON.parse(p.behaviours),
    insight: { icon: p.insight_icon, text: p.insight_text },
    insightClass: p.insight_class,
    current:  { name: p.current_name,  sub: p.current_sub },
    proposed: { name: p.proposed_name, sub: p.proposed_sub },
    deltas: JSON.parse(p.deltas),
  }))
  res.json(result)
})

app.get('/api/route-profiles', (req, res) => {
  const rows = db.prepare('SELECT * FROM route_profiles ORDER BY id').all()
  const result = rows.map(r => ({
    name: r.name, meta: r.meta, tag: r.tag, tagClass: r.tag_class,
    stats:   JSON.parse(r.stats),
    drivers: JSON.parse(r.drivers),
  }))
  res.json(result)
})

// ─── OSRM geometry pre-cache ──────────────────────────────────────────────────

const updateGeometry = db.prepare('UPDATE map_routes SET geometry = ? WHERE id = ?')

async function fetchOSRM(stops) {
  const coords = stops.map(s => `${s[1]},${s[0]}`).join(';')
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
  const d = await res.json()
  if (d.code === 'Ok') {
    return d.routes[0].geometry.coordinates.map(c => [c[1], c[0]])
  }
  return null
}

async function cacheGeometry() {
  const pending = db.prepare("SELECT id, stops FROM map_routes WHERE geometry IS NULL").all()
  if (pending.length === 0) return

  console.log(`Caching road geometry for ${pending.length} routes via OSRM...`)
  for (const r of pending) {
    try {
      const stops = JSON.parse(r.stops)
      const latlngs = await fetchOSRM(stops)
      if (latlngs) {
        updateGeometry.run(JSON.stringify(latlngs), r.id)
        console.log(`  ✓ ${r.id} (${latlngs.length} pts)`)
      } else {
        console.log(`  ✗ ${r.id}: OSRM returned no route`)
      }
    } catch (e) {
      console.log(`  ✗ ${r.id}: ${e.message}`)
    }
  }
  console.log('Geometry cache complete.')
}

// ─── Start ────────────────────────────────────────────────────────────────────

// ─── SPA fallback (todas las rutas no-API devuelven index.html) ──────────────
if (process.env.NODE_ENV === 'production') {
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'))
  })
}

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`BSAS API → http://localhost:${PORT}`)
  cacheGeometry()
})
