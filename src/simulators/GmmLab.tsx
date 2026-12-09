import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt {
  x: number
  y: number
}

interface GaussComp {
  pi: number
  mx: number
  my: number
  sxx: number
  sxy: number
  syy: number
}

const COMP_COLORS = ['#0284c7', '#d97706']

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Two overlapping tilted elliptical clusters (impossible for isotropic K-Means!)
const DATA: Pt[] = (() => {
  const rng = mulberry32(77)
  const randn = () => {
    const u = Math.max(1e-6, rng())
    const v = rng()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  const pts: Pt[] = []
  // Tilted Cluster 0
  for (let i = 0; i < 24; i++) {
    const a = randn() * 1.45
    const b = randn() * 0.42
    pts.push({
      x: 3.9 + a * 0.86 - b * 0.5,
      y: 5.7 + a * 0.5 + b * 0.86,
    })
  }
  // Tilted Cluster 1 overlapping near center
  for (let i = 0; i < 24; i++) {
    const a = randn() * 1.4
    const b = randn() * 0.45
    pts.push({
      x: 6.1 + a * 0.8 - b * -0.6,
      y: 4.3 + a * -0.6 + b * 0.8,
    })
  }
  return pts
})()

function gauss2D(x: number, y: number, c: GaussComp): number {
  const dx = x - c.mx
  const dy = y - c.my
  const det = Math.max(1e-4, c.sxx * c.syy - c.sxy * c.sxy)
  const inv00 = c.syy / det
  const inv01 = -c.sxy / det
  const inv11 = c.sxx / det
  const quad = dx * dx * inv00 + 2 * dx * dy * inv01 + dy * dy * inv11
  return Math.exp(-0.5 * quad) / (2 * Math.PI * Math.sqrt(det))
}

function ellipseParams(c: GaussComp) {
  const tr = c.sxx + c.syy
  const det = Math.max(1e-4, c.sxx * c.syy - c.sxy * c.sxy)
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det))
  const l1 = Math.max(0.05, tr / 2 + disc)
  const l2 = Math.max(0.05, tr / 2 - disc)
  const angleRad = 0.5 * Math.atan2(2 * c.sxy, c.sxx - c.syy)
  return {
    rx1: Math.sqrt(l1),
    ry1: Math.sqrt(l2),
    angleDeg: (-angleRad * 180) / Math.PI, // SVG Y-axis is inverted
  }
}

interface EmState {
  comps: [GaussComp, GaussComp]
  resp: Array<[number, number]>
  iter: number
  logLik: number
}

function computeEStep(comps: [GaussComp, GaussComp]): { resp: Array<[number, number]>; logLik: number } {
  let ll = 0
  const resp: Array<[number, number]> = DATA.map((p) => {
    const p0 = comps[0].pi * gauss2D(p.x, p.y, comps[0])
    const p1 = comps[1].pi * gauss2D(p.x, p.y, comps[1])
    const sum = p0 + p1 + 1e-12
    ll += Math.log(sum)
    return [p0 / sum, p1 / sum]
  })
  return { resp, logLik: ll }
}

function makeInitEm(): EmState {
  // Start with deliberately wide isotropic circles so EM visibly stretches & rotates!
  const comps: [GaussComp, GaussComp] = [
    { pi: 0.5, mx: 3.4, my: 4.5, sxx: 1.5, sxy: 0, syy: 1.5 },
    { pi: 0.5, mx: 6.6, my: 5.5, sxx: 1.5, sxy: 0, syy: 1.5 },
  ]
  const { resp, logLik } = computeEStep(comps)
  return { comps, resp, iter: 0, logLik }
}

const W = 600
const H = 355
const BOX = { x: 40, y: 24, w: 520, h: 304 }
const toX = (x: number) => BOX.x + (x / 10) * BOX.w
const toY = (y: number) => BOX.y + BOX.h - (y / 10) * BOX.h

export function GmmLab() {
  const [em, setEm] = useState<EmState>(makeInitEm)
  const [running, setRunning] = useState(false)

  const stepEM = useCallback(() => {
    setEm((prev) => {
      if (prev.iter >= 24) return prev
      // M-Step
      const nextComps = [0, 1].map((k) => {
        const nk = prev.resp.reduce((s, r) => s + r[k], 0) + 1e-6
        const mx = prev.resp.reduce((s, r, i) => s + r[k] * DATA[i].x, 0) / nk
        const my = prev.resp.reduce((s, r, i) => s + r[k] * DATA[i].y, 0) / nk
        let sxx = 0.06
        let sxy = 0
        let syy = 0.06
        for (let i = 0; i < DATA.length; i++) {
          const dx = DATA[i].x - mx
          const dy = DATA[i].y - my
          sxx += (prev.resp[i][k] * dx * dx) / nk
          sxy += (prev.resp[i][k] * dx * dy) / nk
          syy += (prev.resp[i][k] * dy * dy) / nk
        }
        return { pi: nk / DATA.length, mx, my, sxx, sxy, syy }
      }) as [GaussComp, GaussComp]

      // E-Step
      const { resp, logLik } = computeEStep(nextComps)
      return { comps: nextComps, resp, iter: prev.iter + 1, logLik }
    })
  }, [])

  const isRunning = running && em.iter < 24

  useEffect(() => {
    if (!isRunning) return
    const t = window.setInterval(stepEM, 340)
    return () => window.clearInterval(t)
  }, [isRunning, stepEM])

  const softPointsCount = em.resp.filter(([r0]) => r0 > 0.15 && r0 < 0.85).length
  const scaleX = BOX.w / 10
  const scaleY = BOX.h / 10

  return (
    <SvgExportFrame
      title="高斯混合模型（GMM / EM）軟分群與協方差橢圓演化"
      subtitle="觀察初始圓形分佈如何隨 EM 迭代自動旋轉拉長貼合斜橢圓，交界點以雙色圓餅呈現跨群軟歸屬機率"
      filename={`3.4-gmm-em-iter${em.iter}.svg`}
      onReset={() => {
        setRunning(false)
        setEm(makeInitEm())
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (em.iter >= 24) {
                setEm(makeInitEm())
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停' : '播放 EM 收斂'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              stepEM()
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-sky-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            單步 EM
          </button>
        </div>
      }
      footer={
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
            <div className="text-[10px] text-[var(--text-secondary)]">EM 迭代次數</div>
            <div className="text-sm font-bold font-mono-code text-sky-600 dark:text-sky-400">
              Iter {em.iter} / 24
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
            <div className="text-[10px] text-[var(--text-secondary)]">對數概似 Log-Likelihood ℓ(θ)</div>
            <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
              {em.logLik.toFixed(2)}
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
            <div className="text-[10px] text-[var(--text-secondary)]">交界模糊軟歸屬點數</div>
            <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
              {softPointsCount} 筆（雙色餅點）
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />

          {/* 1σ and 2σ Rotated Covariance Ellipses */}
          {em.comps.map((c, k) => {
            const ep = ellipseParams(c)
            const cx = toX(c.mx)
            const cy = toY(c.my)
            const col = COMP_COLORS[k]
            return (
              <g key={`el-${k}`} transform={`rotate(${ep.angleDeg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}>
                <ellipse
                  cx={cx}
                  cy={cy}
                  rx={ep.rx1 * 2 * scaleX}
                  ry={ep.ry1 * 2 * scaleY}
                  fill={`${col}14`}
                  stroke={col}
                  strokeWidth="1.4"
                  strokeDasharray="5 3"
                />
                <ellipse
                  cx={cx}
                  cy={cy}
                  rx={ep.rx1 * scaleX}
                  ry={ep.ry1 * scaleY}
                  fill={`${col}22`}
                  stroke={col}
                  strokeWidth="2.2"
                />
              </g>
            )
          })}

          {/* Samples rendered as true 2-class Soft-Probability Pie Markers */}
          {DATA.map((p, i) => {
            const r0 = em.resp[i][0]
            const sx = toX(p.x)
            const sy = toY(p.y)
            const radius = 5.8
            const isAmbiguous = r0 > 0.12 && r0 < 0.88
            if (!isAmbiguous) {
              return (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={radius}
                  fill={r0 >= 0.5 ? COMP_COLORS[0] : COMP_COLORS[1]}
                  stroke="#ffffff"
                  strokeWidth="1.4"
                />
              )
            }
            // Draw pie slice for class 0 probability r0
            const ang = r0 * 2 * Math.PI
            const xEnd = sx + radius * Math.sin(ang)
            const yEnd = sy - radius * Math.cos(ang)
            const largeArc = r0 > 0.5 ? 1 : 0
            return (
              <g key={i}>
                <circle cx={sx} cy={sy} r={radius + 2.5} fill="none" stroke="#7c3aed" strokeWidth="1.2" strokeDasharray="2 2" />
                <circle cx={sx} cy={sy} r={radius} fill={COMP_COLORS[1]} />
                <path
                  d={`M ${sx} ${sy} L ${sx} ${sy - radius} A ${radius} ${radius} 0 ${largeArc} 1 ${xEnd.toFixed(2)} ${yEnd.toFixed(2)} Z`}
                  fill={COMP_COLORS[0]}
                />
                <circle cx={sx} cy={sy} r={radius} fill="none" stroke="#ffffff" strokeWidth="1.2" />
              </g>
            )
          })}

          {/* Component centers + Mixing Weights */}
          {em.comps.map((c, k) => (
            <g key={`mu-${k}`}>
              <circle cx={toX(c.mx)} cy={toY(c.my)} r="6" fill="#ffffff" stroke={COMP_COLORS[k]} strokeWidth="2.6" />
              <text x={toX(c.mx) + 10} y={toY(c.my) - 6} fontSize="10.5" fontWeight="700" fill={COMP_COLORS[k]} className="mono">
                μ{k + 1} (π={(c.pi * 100).toFixed(0)}%)
              </text>
            </g>
          ))}
        </svg>
      )}
    </SvgExportFrame>
  )
}
