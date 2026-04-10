import { useEffect, useRef } from 'react'

const LABELS = ['L-7', 'L-6', 'L-5', 'L-4', 'L-3', 'L-2', 'Ayer', 'Hoy']

export function HistoryChart({ data }) {
  const ref = useRef(null)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const W = c.clientWidth || 400
    const H = 80
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, W, H)

    const mn = Math.min(...data) - 4
    const mx = Math.max(...data) + 4
    const padL = 32
    const sx = (W - padL) / (data.length - 1)
    const sy = (H - 20) / (mx - mn)

    // Grid lines
    ;[0.25, 0.5, 0.75, 1].forEach(f => {
      const y = H - 10 - (H - 20) * f
      ctx.beginPath()
      ctx.moveTo(padL, y)
      ctx.lineTo(W, y)
      ctx.strokeStyle = 'rgba(30,100,150,0.07)'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.fillStyle = 'rgba(106,144,168,0.5)'
      ctx.font = '9px DM Mono, monospace'
      ctx.textAlign = 'right'
      ctx.fillText(Math.round(mn + (mx - mn) * f), padL - 4, y + 3)
    })

    // Fill
    const grd = ctx.createLinearGradient(0, 0, 0, H)
    grd.addColorStop(0, 'rgba(26,180,202,0.15)')
    grd.addColorStop(1, 'rgba(26,180,202,0)')
    ctx.beginPath()
    data.forEach((v, i) => {
      const x = padL + i * sx
      const y = H - 10 - (v - mn) * sy
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.lineTo(padL + (data.length - 1) * sx, H - 10)
    ctx.lineTo(padL, H - 10)
    ctx.closePath()
    ctx.fillStyle = grd
    ctx.fill()

    // Line
    ctx.beginPath()
    data.forEach((v, i) => {
      const x = padL + i * sx
      const y = H - 10 - (v - mn) * sy
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.strokeStyle = '#1ab4ca'
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.stroke()

    // Dots
    data.forEach((v, i) => {
      const x = padL + i * sx
      const y = H - 10 - (v - mn) * sy
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fillStyle = i === data.length - 1 ? '#1ab4ca' : 'rgba(26,180,202,0.5)'
      ctx.fill()
    })
  }, [data])

  return (
    <>
      <canvas ref={ref} style={{ width: '100%', height: 80, display: 'block' }} />
      <div className="hist-labels">
        {LABELS.map(l => <span key={l}>{l}</span>)}
      </div>
    </>
  )
}
