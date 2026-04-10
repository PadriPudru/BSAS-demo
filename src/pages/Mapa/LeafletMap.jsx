import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { scoreColor } from '../../data/utils'

// Only called if the server didn't have cached geometry yet
async function fetchOSRMRoute(stops) {
  const coords = stops.map(s => `${s[1]},${s[0]}`).join(';')
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) })
    const d = await res.json()
    if (d.code === 'Ok') {
      return d.routes[0].geometry.coordinates.map(c => [c[1], c[0]])
    }
  } catch (e) { /* use fallback */ }
  return null
}

export function LeafletMap({ route, onOverlayData }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layersRef = useRef([])

  // Init map once
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return
    const map = L.map(containerRef.current, { zoomControl: true, attributionControl: true })
      .setView([28.1399, -15.4284], 13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map)
    mapRef.current = map
    return () => { map.remove(); mapRef.current = null }
  }, [])

  // Draw route when it changes
  useEffect(() => {
    if (!mapRef.current || !route) return
    const map = mapRef.current

    layersRef.current.forEach(l => map.removeLayer(l))
    layersRef.current = []
    const addLayer = l => { l.addTo(map); layersRef.current.push(l) }

    // Draw straight-line fallback immediately (while waiting for geometry)
    const fallback = L.polyline(route.stops, {
      color: route.color, weight: 4, opacity: 0.5, dashArray: '7 5',
    })
    addLayer(fallback)

    // Stop markers
    route.stops.forEach((s, i) => {
      addLayer(
        L.circleMarker(s, { radius: 6, fillColor: '#0A2A4A', color: route.color, weight: 2.5, fillOpacity: 1 })
          .bindPopup(`<b>Parada ${i + 1}</b><br>${route.stopNames[i]}`)
      )
    })

    // Braking event markers
    route.modPoints.forEach(p => {
      addLayer(
        L.circleMarker(p, { radius: 7, fillColor: '#D4AE12', color: '#B8960A', weight: 1.5, fillOpacity: 0.85 })
          .bindPopup('<b>Frenada moderada</b><br>Intensidad: 0.35–0.5 g')
      )
    })
    route.harshPoints.forEach(p => {
      addLayer(
        L.circleMarker(p, { radius: 9, fillColor: '#C04A2A', color: '#9a3020', weight: 1.5, fillOpacity: 0.9 })
          .bindPopup('<b>⚠ Frenada brusca</b><br>Intensidad: >0.5 g')
      )
    })

    // Depot marker
    addLayer(
      L.circleMarker([28.1399, -15.4284], { radius: 11, fillColor: '#0A2A4A', color: '#1ab4ca', weight: 2.5, fillOpacity: 1 })
        .bindPopup('<b>🚌 Cochera Las Palmas</b><br>Estación Santa Catalina · Punto de sincronización BSAS')
    )

    // Fly to route bounds
    map.flyToBounds(L.latLngBounds(route.stops).pad(0.15), { duration: 1.2, maxZoom: route.zoom })

    // Use pre-cached geometry if available, otherwise fetch from OSRM
    const drawRealLine = (latlngs) => {
      if (!latlngs || latlngs.length < 2) return
      map.removeLayer(fallback)
      const realLine = L.polyline(latlngs, { color: route.color, weight: 4.5, opacity: 0.88, smoothFactor: 1 })
      realLine.addTo(map)
      layersRef.current.push(realLine)
      map.flyToBounds(L.latLngBounds(latlngs).pad(0.1), { duration: 1, maxZoom: route.zoom })
    }

    if (route.geometry && route.geometry.length > 1) {
      // Server already has cached real road geometry — use immediately
      drawRealLine(route.geometry)
    } else {
      // Geometry not cached yet — fetch from OSRM directly
      fetchOSRMRoute(route.stops).then(drawRealLine)
    }

    onOverlayData?.({
      title: route.name,
      driver: route.driver,
      score: route.score,
      services: route.services,
      km: route.km,
      harsh: route.harsh,
      mod: route.mod,
    })
  }, [route])

  return <div ref={containerRef} style={{ flex: 1, minHeight: 0 }} />
}
