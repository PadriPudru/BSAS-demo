export function scoreColor(s) {
  if (s >= 80) return 'var(--aqua2)'
  if (s >= 60) return 'var(--amber)'
  return 'var(--rust)'
}

export function scoreFillClass(s) {
  if (s >= 80) return 'f-aq'
  if (s >= 60) return 'f-am'
  return 'f-rs'
}

export function statusBadgeClass(st) {
  if (st === 'ok')   return 'tb-ok'
  if (st === 'warn') return 'tb-warn'
  return 'tb-bad'
}

export function statusBadgeText(st) {
  if (st === 'ok')   return 'Óptimo'
  if (st === 'warn') return 'Atención'
  return 'Alerta'
}

export function miniBarColor(v) {
  if (v >= 80) return '#1ab4ca'
  if (v >= 60) return '#D4AE12'
  return '#C04A2A'
}

export function padTime(n) {
  return String(n).padStart(2, '0')
}
