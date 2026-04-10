import { useEffect, useRef } from 'react'

export function MiniSparkline({ data, stroke = 'rgb(26,180,202)', warnLine, height = 60 }) {
  const ref = useRef(null)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const W = c.clientWidth || 400
    c.width = W
    c.height = height
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, W, height)

    const mn = Math.min(...data) * 0.92
    const mx = Math.max(...data) * 1.08
    const sx = W / (data.length - 1)
    const sy = (height - 12) / (mx - mn)

    if (warnLine !== undefined) {
      const wy = height - 12 - (warnLine - mn) * sy
      ctx.save()
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(0, wy)
      ctx.lineTo(W, wy)
      ctx.strokeStyle = 'rgba(184,150,10,0.35)'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.restore()
    }

    const grd = ctx.createLinearGradient(0, 0, 0, height)
    grd.addColorStop(0, stroke.replace(')', ',0.15)').replace('rgb', 'rgba'))
    grd.addColorStop(1, stroke.replace(')', ',0)').replace('rgb', 'rgba'))

    ctx.beginPath()
    data.forEach((v, i) => {
      const x = i * sx, y = height - 12 - (v - mn) * sy
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.lineTo((data.length - 1) * sx, height)
    ctx.lineTo(0, height)
    ctx.closePath()
    ctx.fillStyle = grd
    ctx.fill()

    ctx.beginPath()
    data.forEach((v, i) => {
      const x = i * sx, y = height - 12 - (v - mn) * sy
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.strokeStyle = stroke
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.stroke()

    const lx = (data.length - 1) * sx
    const ly = height - 12 - (data[data.length - 1] - mn) * sy
    ctx.beginPath()
    ctx.arc(lx, ly, 3.5, 0, Math.PI * 2)
    ctx.fillStyle = stroke
    ctx.fill()
  }, [data, stroke, warnLine, height])

  return <canvas ref={ref} style={{ width: '100%', height: `${height}px`, display: 'block' }} />
}
