// Datos mensuales — coste correctivo vs predictivo (próximos 6 meses)
const MONTHS   = ['Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep']
const CORRECT_M = [18500, 22000, 19800, 25000, 21000, 28000]  // sin BSAS
const PREDICT_M = [14200, 13800, 12900, 13500, 12200, 11800]  // con BSAS

// Acumulados
const CORRECT_C = CORRECT_M.reduce((a, v) => [...a, (a.at(-1) ?? 0) + v], [])
// → [18500, 40500, 60300, 85300, 106300, 134300]
const PREDICT_C = PREDICT_M.reduce((a, v) => [...a, (a.at(-1) ?? 0) + v], [])
// → [14200, 28000, 40900, 54400,  66600,  78400]

// ── SVG layout ────────────────────────────────────────────────────────────────
// viewBox "0 0 620 170" | plot: x[64..600] y[30..148] | maxY = 140000
const XS = [64, 175, 286, 397, 508, 600]
const maxY = 140000
const yOf = v => 148 - (v / maxY) * 118

const CY = CORRECT_C.map(yOf)
const PY = PREDICT_C.map(yOf)

// Smooth bezier path through points (horizontal tangents at each node)
function smooth(xs, ys) {
  let d = `M ${xs[0]},${ys[0].toFixed(1)}`
  for (let i = 0; i < xs.length - 1; i++) {
    const cx = ((xs[i] + xs[i + 1]) / 2).toFixed(1)
    d += ` C ${cx},${ys[i].toFixed(1)} ${cx},${ys[i + 1].toFixed(1)} ${xs[i + 1]},${ys[i + 1].toFixed(1)}`
  }
  return d
}

const CORRECT_LINE  = smooth(XS, CY)
const PREDICT_LINE  = smooth(XS, PY)
const CORRECT_AREA  = CORRECT_LINE + ' L 600,148 L 64,148 Z'
const PREDICT_AREA  = PREDICT_LINE + ' L 600,148 L 64,148 Z'

// Zona de ahorro: correctivo hacia adelante + predictivo en reversa
function smoothReverse(xs, ys) {
  let d = `L ${xs.at(-1)},${ys.at(-1).toFixed(1)}`
  for (let i = xs.length - 2; i >= 0; i--) {
    const cx = ((xs[i] + xs[i + 1]) / 2).toFixed(1)
    d += ` C ${cx},${ys[i + 1].toFixed(1)} ${cx},${ys[i].toFixed(1)} ${xs[i]},${ys[i].toFixed(1)}`
  }
  return d
}
const SAVINGS_AREA = CORRECT_LINE + smoothReverse(XS, PY) + ' Z'

// Grilla horizontal
const GRID = [
  { y: yOf(0),       label: '€0' },
  { y: yOf(35000),   label: '€35k' },
  { y: yOf(70000),   label: '€70k' },
  { y: yOf(105000),  label: '€105k' },
  { y: yOf(140000),  label: '€140k' },
]

// Desglose del ahorro por componente
const BREAKDOWN = [
  { label: 'Pastillas (delantera + trasera)', amt: 22360, pct: 40, color: 'var(--aqua)' },
  { label: 'Discos de freno',                amt: 15652, pct: 28, color: 'var(--aqua2)' },
  { label: 'Líquido de frenos',              amt: 10062, pct: 18, color: '#3d8b3d' },
  { label: 'Mano de obra y paradas',         amt:  7826, pct: 14, color: 'var(--amber)' },
]

function fmt(n) {
  return '€' + n.toLocaleString('es-ES')
}

// ── Componente principal ──────────────────────────────────────────────────────
export function CostChart() {
  const totalSin  = CORRECT_C.at(-1)  // 134300
  const totalCon  = PREDICT_C.at(-1)  // 78400
  const totalSave = totalSin - totalCon // 55900
  const reducPct  = ((totalSave / totalSin) * 100).toFixed(0) // 41%

  return (
    <div className="impact-card">

      {/* ── Cabecera ── */}
      <div className="ic-header">
        <div>
          <div className="ic-title">Impacto económico BSAS · Proyección 6 meses</div>
          <div className="ic-sub">Coste acumulado comparado · Sin intervención predictiva vs con BSAS activo</div>
        </div>
        <span className="pg-badge badge-am">ANÁLISIS</span>
      </div>

      {/* ── KPIs de coste ── */}
      <div className="ic-kpis">
        <div className="ic-kpi ic-kpi-bad">
          <div className="ic-kpi-label">Sin BSAS · Correctivo</div>
          <div className="ic-kpi-val">{fmt(totalSin)}</div>
          <div className="ic-kpi-note">Coste total estimado 6 meses</div>
        </div>
        <div className="ic-kpi-arrow">→</div>
        <div className="ic-kpi ic-kpi-ok">
          <div className="ic-kpi-label">Con BSAS · Predictivo</div>
          <div className="ic-kpi-val">{fmt(totalCon)}</div>
          <div className="ic-kpi-note">Coste total con mantenimiento planificado</div>
        </div>
        <div className="ic-kpi-arrow">→</div>
        <div className="ic-kpi ic-kpi-save">
          <div className="ic-kpi-label">Ahorro total proyectado</div>
          <div className="ic-kpi-val">{fmt(totalSave)}</div>
          <div className="ic-kpi-note">Reducción del {reducPct}% sobre coste correctivo</div>
        </div>
        <div className="ic-kpi ic-kpi-pct">
          <div className="ic-kpi-label">Reducción de costes</div>
          <div className="ic-kpi-val">{reducPct}<span className="ic-pct-sym">%</span></div>
          <div className="ic-kpi-note">↑ {fmt(Math.round(totalSave / 6))}/mes promedio</div>
        </div>
      </div>

      {/* ── Gráfico SVG ── */}
      <div className="ic-chart-wrap">
        <div className="ic-chart-title">Coste acumulado proyectado</div>
        <svg viewBox="0 0 620 170" preserveAspectRatio="xMidYMid meet" className="ic-svg">
          <defs>
            <linearGradient id="gradCorrect" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C04A2A" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#C04A2A" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="gradPredict" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1ab4ca" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1ab4ca" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="gradSavings" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3d8b3d" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#3d8b3d" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* Grilla */}
          {GRID.map(({ y, label }) => (
            <g key={label}>
              <line x1="64" y1={y.toFixed(1)} x2="600" y2={y.toFixed(1)}
                stroke="rgba(30,100,150,0.07)" strokeWidth="1" />
              <text x="60" y={(y + 4).toFixed(1)} textAnchor="end"
                fontSize="11" fontFamily="DM Mono, monospace" fill="rgba(106,144,168,0.75)">
                {label}
              </text>
            </g>
          ))}

          {/* Áreas */}
          <path d={CORRECT_AREA} fill="url(#gradCorrect)" />
          <path d={PREDICT_AREA} fill="url(#gradPredict)" />
          <path d={SAVINGS_AREA} fill="url(#gradSavings)" />

          {/* Líneas */}
          <path d={CORRECT_LINE} fill="none" stroke="#C04A2A" strokeWidth="2" strokeLinejoin="round" />
          <path d={PREDICT_LINE} fill="none" stroke="#1ab4ca" strokeWidth="2.5" strokeLinejoin="round" />

          {/* Puntos CORRECT */}
          {XS.map((x, i) => (
            <circle key={i} cx={x} cy={CY[i].toFixed(1)} r="3.5"
              fill="#fff" stroke="#C04A2A" strokeWidth="1.8" />
          ))}
          {/* Puntos PREDICT */}
          {XS.map((x, i) => (
            <circle key={i} cx={x} cy={PY[i].toFixed(1)} r="3.5"
              fill="#fff" stroke="#1ab4ca" strokeWidth="1.8" />
          ))}

          {/* Etiquetas de meses */}
          {MONTHS.map((m, i) => (
            <text key={i} x={XS[i]} y="163" textAnchor="middle"
              fontSize="12" fontFamily="DM Sans, sans-serif" fill="rgba(106,144,168,0.85)">
              {m}
            </text>
          ))}

          {/* Anotación ahorro final */}
          <line x1="600" y1={CY.at(-1).toFixed(1)} x2="600" y2={PY.at(-1).toFixed(1)}
            stroke="#3d8b3d" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="596" y="42" textAnchor="end" fontSize="12"
            fontFamily="DM Sans, sans-serif" fill="#3d8b3d" fontWeight="700">
            {fmt(totalSave)}
          </text>
          <text x="596" y="56" textAnchor="end" fontSize="10.5"
            fontFamily="DM Sans, sans-serif" fill="#3d8b3d" opacity="0.8">
            ahorro total
          </text>

          {/* Leyenda */}
          <rect x="66" y="14" width="10" height="10" rx="2" fill="#C04A2A" opacity="0.7" />
          <text x="80" y="23" fontSize="11" fontFamily="DM Sans, sans-serif" fill="rgba(106,144,168,0.9)">Sin BSAS (correctivo)</text>
          <rect x="210" y="14" width="10" height="10" rx="2" fill="#1ab4ca" opacity="0.7" />
          <text x="224" y="23" fontSize="11" fontFamily="DM Sans, sans-serif" fill="rgba(106,144,168,0.9)">Con BSAS (predictivo)</text>
          <rect x="354" y="14" width="10" height="10" rx="2" fill="#3d8b3d" opacity="0.6" />
          <text x="368" y="23" fontSize="11" fontFamily="DM Sans, sans-serif" fill="rgba(106,144,168,0.9)">Zona de ahorro</text>
        </svg>
      </div>

      {/* ── Desglose por componente ── */}
      <div className="ic-breakdown">
        <div className="ic-bd-title">Desglose del ahorro por componente</div>
        <div className="ic-bd-rows">
          {BREAKDOWN.map((b, i) => (
            <div key={i} className="ic-bd-row">
              <div className="ic-bd-label">{b.label}</div>
              <div className="ic-bd-bar-wrap">
                <div className="ic-bd-bar-bg">
                  <div
                    className="ic-bd-bar-fill"
                    style={{
                      width: `${b.pct}%`,
                      background: b.color,
                      animationDelay: `${i * 0.12}s`,
                    }}
                  />
                </div>
              </div>
              <div className="ic-bd-amt">{fmt(b.amt)}</div>
              <div className="ic-bd-pct" style={{ color: b.color }}>{b.pct}%</div>
            </div>
          ))}
        </div>
        <div className="ic-bd-total">
          <span className="ic-bd-total-label">Total ahorro proyectado</span>
          <span className="ic-bd-total-val">{fmt(totalSave)}</span>
        </div>
      </div>

    </div>
  )
}
