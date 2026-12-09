import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt {
  x: number
  y: number
}

type InitMode = 'plusplus' | 'random'

const COLORS = ['#0284c7', '#d97706', '#19946b', '#d94848', '#7c3aed']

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

const POINTS: Pt[] = (() => {
  const rng = mulberry32(101)
  const centers = [
    { x: 2.2, y: 7.6 },
    { x: 7.7, y: 7.7 },
    { x: 2.5, y: 2.4 },
    { x: 7.6, y: 2.5 },
  ]
  const pts: Pt[] = []
  for (const c of centers) {
    for (let i = 0; i < 12; i++) {
      const ang = rng() * Math.PI * 2
      const rad = Math.sqrt(rng()) * 1.45
      pts.push({
        x: Math.max(0.5, Math.min(9.5, c.x + Math.cos(ang) * rad)),
        y: Math.max(0.5, Math.min(9.5, c.y + Math.sin(ang) * rad)),
      })
    }
  }
  return pts
})()

function initCentroids(pts: Pt[], k: number, mode: InitMode, seed: number): Pt[] {
  const rng = mulberry32(seed * 97 + k * 13)
  if (mode === 'random') {
    // Deliberately pick random points (prone to clustering initial seeds in one corner)
    const chosen: Pt[] = []
    const pool = [...pts]
    for (let i = 0; i < k; i++) {
      const idx = Math.floor(rng() * Math.min(pool.length, Math.max(k + 4, 18)))
      chosen.push({ ...pool[idx] })
      pool.splice(idx, 1)
    }
    return chosen
  }

  // Genuine K-Means++ D(x)^2 weighted sampling
  const centroids: Pt[] = [{ ...pts[Math.floor(rng() * pts.length)] }]
  while (centroids.length < k) {
    const d2 = pts.map((p) => {
      let best = Infinity
      for (const c of centroids) {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2
        if (d < best) best = d
      }
      return best
    })
    const total = d2.reduce((a, b) => a + b, 0) || 1
    let r = rng() * total
    let picked = pts[0]
    for (let i = 0; i < pts.length; i++) {
      r -= d2[i]
      if (r <= 0) {
        picked = pts[i]
        break
      }
    }
    centroids.push({ ...picked })
  }
  return centroids
}

interface KmState {
  centroids: Pt[]
  trails: Pt[][]
  assignments: number[]
  phase: 'assign' | 'update'
  iter: number
  converged: boolean
}

function makeKmInit(k: number, mode: InitMode, seed: number): KmState {
  const centroids = initCentroids(POINTS, k, mode, seed)
  return {
    centroids,
    trails: centroids.map((c) => [{ ...c }]),
    assignments: POINTS.map(() => -1),
    phase: 'assign',
    iter: 0,
    converged: false,
  }
}

const W = 600
const H = 360
const BOX = { x: 36, y: 24, w: 528, h: 308 }
const toX = (x: number) => BOX.x + (x / 10) * BOX.w
const toY = (y: number) => BOX.y + BOX.h - (y / 10) * BOX.h

export function KMeansLab() {
  const [k, setK] = useState(4)
  const [initMode, setInitMode] = useState<InitMode>('plusplus')
  const [seed, setSeed] = useState(3)
  const [running, setRunning] = useState(false)
  const [km, setKm] = useState<KmState>(() => makeKmInit(4, 'plusplus', 3))

  const reset = (nextK = k, nextMode = initMode, nextSeed = seed) => {
    setRunning(false)
    setK(nextK)
    setInitMode(nextMode)
    setSeed(nextSeed)
    setKm(makeKmInit(nextK, nextMode, nextSeed))
  }

  const stepOnce = useCallback(() => {
    setKm((prev) => {
      if (prev.converged) return prev
      if (prev.phase === 'assign') {
        const nextAssign = POINTS.map((p) => {
          let bestIdx = 0
          let bestD = Infinity
          for (let ci = 0; ci < prev.centroids.length; ci++) {
            const d = (p.x - prev.centroids[ci].x) ** 2 + (p.y - prev.centroids[ci].y) ** 2
            if (d < bestD) {
              bestD = d
              bestIdx = ci
            }
          }
          return bestIdx
        })
        return { ...prev, assignments: nextAssign, phase: 'update' }
      }

      // Phase === 'update': move each centroid to cluster mean
      let maxShift = 0
      const nextCentroids = prev.centroids.map((oldC, ci) => {
        const members = POINTS.filter((_, pi) => prev.assignments[pi] === ci)
        if (members.length === 0) return oldC
        const nx = members.reduce((s, p) => s + p.x, 0) / members.length
        const ny = members.reduce((s, p) => s + p.y, 0) / members.length
        const shift = Math.hypot(nx - oldC.x, ny - oldC.y)
        if (shift > maxShift) maxShift = shift
        return { x: nx, y: ny }
      })
      const nextTrails = prev.trails.map((tr, ci) => [...tr, { ...nextCentroids[ci] }])
      return {
        centroids: nextCentroids,
        trails: nextTrails,
        assignments: prev.assignments,
        phase: 'assign',
        iter: prev.iter + 1,
        converged: maxShift < 1e-3 || prev.iter >= 20,
      }
    })
  }, [])

  const isRunning = running && !km.converged

  useEffect(() => {
    if (!isRunning) return
    const t = window.setInterval(stepOnce, 480)
    return () => window.clearInterval(t)
  }, [isRunning, stepOnce])

  const sse = useMemo(() => {
    if (km.assignments[0] === -1) return null
    return POINTS.reduce((s, p, i) => {
      const c = km.centroids[km.assignments[i]]
      return s + (c ? (p.x - c.x) ** 2 + (p.y - c.y) ** 2 : 0)
    }, 0)
  }, [km])

  // Voronoi shaded background cells
  const voronoiCells = useMemo(() => {
    const cols = 42
    const rows = 26
    const cw = BOX.w / cols
    const ch = BOX.h / rows
    const out: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = ((c + 0.5) / cols) * 10
        const py = 10 - ((r + 0.5) / rows) * 10
        let best = 0
        let bestD = Infinity
        for (let ci = 0; ci < km.centroids.length; ci++) {
          const d = (px - km.centroids[ci].x) ** 2 + (py - km.centroids[ci].y) ** 2
          if (d < bestD) {
            bestD = d
            best = ci
          }
        }
        out.push({
          x: BOX.x + c * cw,
          y: BOX.y + r * ch,
          w: cw + 0.7,
          h: ch + 0.7,
          fill: `${COLORS[best % COLORS.length]}22`,
        })
      }
    }
    return out
  }, [km.centroids])

  return (
    <SvgExportFrame
      title="K-Means 與 K-Means++ 分步迭代模擬（Voronoi 劃分＋質心軌跡）"
      subtitle="交替執行「Step 1 指派最近群心」與「Step 2 質心移至群平均」，比較 K-Means++ 與隨機選種的 SSE 差異"
      filename={`3.1-kmeans-${initMode}-k${k}.svg`}
      onReset={() => reset(k, initMode, seed + 1)}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (km.converged) {
                setKm(makeKmInit(k, initMode, seed))
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停' : '自動收斂'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              stepOnce()
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-sky-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            {km.phase === 'assign' ? '步進：指派點' : '步進：移群心'}
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => reset(k, 'plusplus', seed)}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  initMode === 'plusplus' ? 'bg-sky-600 text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                K-Means++（D² 智慧選種）
              </button>
              <button
                type="button"
                onClick={() => reset(k, 'random', seed)}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  initMode === 'random' ? 'bg-amber-600 text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                普通隨機選種（易卡局部最優）
              </button>
            </div>
            <label className="flex items-center gap-2 font-mono-code">
              <span className="text-[var(--text-secondary)]">群數 K:</span>
              <input
                type="range"
                min={2}
                max={5}
                step={1}
                value={k}
                onChange={(e) => reset(Number(e.target.value), initMode, seed)}
              />
              <strong className="text-sky-600 dark:text-sky-400">K = {k}</strong>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">當前階段 / 迭代</div>
              <div className="text-sm font-bold font-mono-code text-sky-600 dark:text-sky-400">
                {km.converged ? `已收斂 (Iter ${km.iter})` : `Iter ${km.iter} · ${km.phase === 'assign' ? '待指派' : '待移群心'}`}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">群內平方誤差 SSE</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {sse === null ? '尚未指派' : sse.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">初始化策略</div>
              <div className="text-sm font-bold text-[var(--text-primary)]">
                {initMode === 'plusplus' ? 'K-Means++' : 'Naive Random'}
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          {/* Voronoi regions */}
          {voronoiCells.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
          ))}
          <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />

          {/* Faint spokes from assigned points to their centroid */}
          {POINTS.map((p, i) => {
            const ci = km.assignments[i]
            if (ci < 0 || !km.centroids[ci]) return null
            return (
              <line
                key={`sp-${i}`}
                x1={toX(p.x)}
                y1={toY(p.y)}
                x2={toX(km.centroids[ci].x)}
                y2={toY(km.centroids[ci].y)}
                stroke={COLORS[ci % COLORS.length]}
                strokeOpacity="0.22"
                strokeWidth="1.1"
              />
            )
          })}

          {/* Samples */}
          {POINTS.map((p, i) => {
            const ci = km.assignments[i]
            const col = ci >= 0 ? COLORS[ci % COLORS.length] : '#64748b'
            return (
              <circle
                key={`p-${i}`}
                cx={toX(p.x)}
                cy={toY(p.y)}
                r="4.8"
                fill={col}
                stroke="#ffffff"
                strokeWidth="1.4"
              />
            )
          })}

          {/* Centroid movement trails */}
          {km.trails.map((tr, ci) =>
            tr.length > 1 ? (
              <polyline
                key={`tr-${ci}`}
                points={tr.map((p) => `${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`).join(' ')}
                fill="none"
                stroke={COLORS[ci % COLORS.length]}
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />
            ) : null,
          )}

          {/* Active Centroid Crosshair Markers */}
          {km.centroids.map((c, ci) => {
            const sx = toX(c.x)
            const sy = toY(c.y)
            const col = COLORS[ci % COLORS.length]
            return (
              <g key={`c-${ci}`}>
                <circle cx={sx} cy={sy} r="10.5" fill="#ffffff" stroke={col} strokeWidth="2.8" />
                <path d={`M ${sx - 5} ${sy} L ${sx + 5} ${sy} M ${sx} ${sy - 5} L ${sx} ${sy + 5}`} stroke={col} strokeWidth="2.2" />
                <text x={sx + 13} y={sy - 6} fontSize="10.5" fontWeight="700" fill={col} className="mono">
                  μ{ci + 1}
                </text>
              </g>
            )
          })}
        </svg>
      )}
    </SvgExportFrame>
  )
}
