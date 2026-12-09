import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type SurfaceId = 'ravine' | 'tilted' | 'nonconvex'

interface Pt {
  x: number
  y: number
  loss: number
}

interface OptState {
  gd: Pt[]
  mom: Pt[]
  momV: { vx: number; vy: number }
  adam: Pt[]
  adamM: { mx: number; my: number }
  adamV: { vx: number; vy: number }
  step: number
}

const W = 600
const H = 370
const DOMAIN = 3.2

const toSvgX = (x: number) => ((x + DOMAIN) / (2 * DOMAIN)) * W
const toSvgY = (y: number) => ((DOMAIN - y) / (2 * DOMAIN)) * H
const fromSvgX = (sx: number) => (sx / W) * 2 * DOMAIN - DOMAIN
const fromSvgY = (sy: number) => DOMAIN - (sy / H) * 2 * DOMAIN

function evalLoss(surface: SurfaceId, x: number, y: number): number {
  if (surface === 'ravine') {
    return 0.14 * x * x + 1.65 * y * y
  }
  if (surface === 'tilted') {
    // Rotated ellipse inspired by Figure 1 Gradient Descent contour
    const u = 0.82 * x + 0.57 * y
    const v = -0.57 * x + 0.82 * y
    return 0.18 * u * u + 1.45 * v * v
  }
  // Non-convex double well (global min near (1.2, 0.2), local min near (-1.4, -0.4))
  return (
    0.16 * (x * x + y * y) +
    1.15 * Math.exp(-((x - 0.1) ** 2 + (y + 0.1) ** 2) / 0.85) -
    1.35 * Math.exp(-((x - 1.35) ** 2 + (y - 0.2) ** 2) / 1.3) -
    0.72 * Math.exp(-((x + 1.45) ** 2 + (y + 0.45) ** 2) / 1.0) +
    1.5
  )
}

function evalGrad(surface: SurfaceId, x: number, y: number): { gx: number; gy: number } {
  const eps = 1e-4
  const gx = (evalLoss(surface, x + eps, y) - evalLoss(surface, x - eps, y)) / (2 * eps)
  const gy = (evalLoss(surface, x, y + eps) - evalLoss(surface, x, y - eps)) / (2 * eps)
  return { gx, gy }
}

function makeInitialState(surface: SurfaceId, startX: number, startY: number): OptState {
  const p0: Pt = { x: startX, y: startY, loss: evalLoss(surface, startX, startY) }
  return {
    gd: [p0],
    mom: [p0],
    momV: { vx: 0, vy: 0 },
    adam: [p0],
    adamM: { mx: 0, my: 0 },
    adamV: { vx: 0, vy: 0 },
    step: 0,
  }
}

export function GradientDescentLab() {
  const [surface, setSurface] = useState<SurfaceId>('tilted')
  const [lr, setLr] = useState(0.24)
  const [beta, setBeta] = useState(0.82)
  const [startPt, setStartPt] = useState({ x: -2.35, y: 1.45 })
  const [running, setRunning] = useState(false)
  const [state, setState] = useState<OptState>(() => makeInitialState('tilted', -2.35, 1.45))

  const resetRace = (s = surface, pt = startPt) => {
    setRunning(false)
    setState(makeInitialState(s, pt.x, pt.y))
  }

  const doStep = useCallback(() => {
    setState((prev) => {
      if (prev.step >= 65) return prev
      const t = prev.step + 1

      // 1) Vanilla GD
      const lastGd = prev.gd[prev.gd.length - 1]
      const gGd = evalGrad(surface, lastGd.x, lastGd.y)
      const gdX = Math.max(-DOMAIN, Math.min(DOMAIN, lastGd.x - lr * gGd.gx))
      const gdY = Math.max(-DOMAIN, Math.min(DOMAIN, lastGd.y - lr * gGd.gy))

      // 2) Momentum
      const lastMom = prev.mom[prev.mom.length - 1]
      const gMom = evalGrad(surface, lastMom.x, lastMom.y)
      const vx = beta * prev.momV.vx + gMom.gx
      const vy = beta * prev.momV.vy + gMom.gy
      const momX = Math.max(-DOMAIN, Math.min(DOMAIN, lastMom.x - lr * 0.45 * vx))
      const momY = Math.max(-DOMAIN, Math.min(DOMAIN, lastMom.y - lr * 0.45 * vy))

      // 3) Adam
      const lastAdam = prev.adam[prev.adam.length - 1]
      const gAdam = evalGrad(surface, lastAdam.x, lastAdam.y)
      const b1 = 0.88
      const b2 = 0.99
      const mx = b1 * prev.adamM.mx + (1 - b1) * gAdam.gx
      const my = b1 * prev.adamM.my + (1 - b1) * gAdam.gy
      const avx = b2 * prev.adamV.vx + (1 - b2) * gAdam.gx * gAdam.gx
      const avy = b2 * prev.adamV.vy + (1 - b2) * gAdam.gy * gAdam.gy
      const mxh = mx / (1 - Math.pow(b1, t))
      const myh = my / (1 - Math.pow(b1, t))
      const vxh = avx / (1 - Math.pow(b2, t))
      const vyh = avy / (1 - Math.pow(b2, t))
      const adamX = Math.max(-DOMAIN, Math.min(DOMAIN, lastAdam.x - (lr * 0.85 * mxh) / (Math.sqrt(vxh) + 1e-6)))
      const adamY = Math.max(-DOMAIN, Math.min(DOMAIN, lastAdam.y - (lr * 0.85 * myh) / (Math.sqrt(vyh) + 1e-6)))

      return {
        gd: [...prev.gd, { x: gdX, y: gdY, loss: evalLoss(surface, gdX, gdY) }],
        mom: [...prev.mom, { x: momX, y: momY, loss: evalLoss(surface, momX, momY) }],
        momV: { vx, vy },
        adam: [...prev.adam, { x: adamX, y: adamY, loss: evalLoss(surface, adamX, adamY) }],
        adamM: { mx, my },
        adamV: { vx: avx, vy: avy },
        step: t,
      }
    })
  }, [surface, lr, beta])

  const isRunning = running && state.step < 65

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(doStep, 95)
    return () => window.clearInterval(timer)
  }, [isRunning, doStep])

  // Precompute contour heatmap grid cells
  const contourCells = useMemo(() => {
    const cols = 46
    const rows = 30
    const cw = W / cols
    const ch = H / rows
    const cells: Array<{ x: number; y: number; w: number; h: number; level: number }> = []
    let minL = Infinity
    let maxL = -Infinity
    const vals: number[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = fromSvgX((c + 0.5) * cw)
        const cy = fromSvgY((r + 0.5) * ch)
        const v = evalLoss(surface, cx, cy)
        vals.push(v)
        if (v < minL) minL = v
        if (v > maxL) maxL = v
      }
    }
    let k = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const norm = (vals[k++] - minL) / (maxL - minL + 1e-6)
        const level = Math.floor(Math.sqrt(norm) * 10)
        cells.push({ x: c * cw, y: r * ch, w: cw + 0.6, h: ch + 0.6, level })
      }
    }
    return cells
  }, [surface])

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const pt = { x: fromSvgX(sx), y: fromSvgY(sy) }
    setStartPt(pt)
    resetRace(surface, pt)
  }

  const lastGd = state.gd[state.gd.length - 1]
  const lastMom = state.mom[state.mom.length - 1]
  const lastAdam = state.adam[state.adam.length - 1]

  const toPolyline = (pts: Pt[]) =>
    pts.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`).join(' ')

  return (
    <SvgExportFrame
      title="梯度下降最佳化器同場競速（點擊等高線任意處設定起點）"
      subtitle="即時比較標準 GD（紅）、Momentum 動量（藍）與 Adam 自適應（綠）在同一地形上的收斂路徑"
      filename={`0.3-gradient-descent-${surface}.svg`}
      onReset={() => resetRace()}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (state.step >= 65) {
                setState(makeInitialState(surface, startPt.x, startPt.y))
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停' : '播放競速'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              doStep()
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-indigo-400 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            單步
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          {/* Terrain Selector */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">損失地形：</span>
            {(
              [
                ['tilted', '旋轉橢圓（附圖一）'],
                ['ravine', '狹長峽谷（觀察震盪）'],
                ['nonconvex', '雙谷非凸（局部極小值）'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSurface(id)
                  resetRace(id, startPt)
                }}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  surface === id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Hyperparameter Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">學習率 Learning Rate (α)</span>
                <strong className="text-indigo-600 dark:text-indigo-400">{lr.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.62}
                step={0.01}
                value={lr}
                onChange={(e) => {
                  setLr(Number(e.target.value))
                  resetRace()
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">動量係數 Momentum (β)</span>
                <strong className="text-indigo-600 dark:text-indigo-400">{beta.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.3}
                max={0.95}
                step={0.02}
                value={beta}
                onChange={(e) => {
                  setBeta(Number(e.target.value))
                  resetRace()
                }}
                className="w-full"
              />
            </label>
          </div>

          {/* Live Race Scoreboard */}
          <div className="grid grid-cols-3 gap-2 text-xs text-center">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-rose-500/30 p-2">
              <div className="font-bold text-rose-600 dark:text-rose-400">GD（標準）</div>
              <div className="font-mono-code mt-0.5 text-[var(--text-primary)]">
                Loss = {lastGd.loss.toFixed(4)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-indigo-500/30 p-2">
              <div className="font-bold text-indigo-600 dark:text-indigo-400">Momentum</div>
              <div className="font-mono-code mt-0.5 text-[var(--text-primary)]">
                Loss = {lastMom.loss.toFixed(4)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-emerald-500/30 p-2">
              <div className="font-bold text-emerald-600 dark:text-emerald-400">Adam</div>
              <div className="font-mono-code mt-0.5 text-[var(--text-primary)]">
                Loss = {lastAdam.loss.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto cursor-crosshair select-none"
          onClick={handleCanvasClick}
        >
          {/* Quantized Contour Bands */}
          {contourCells.map((cell, idx) => {
            const alpha = 0.04 + (10 - cell.level) * 0.032
            return (
              <rect
                key={idx}
                x={cell.x}
                y={cell.y}
                width={cell.w}
                height={cell.h}
                fill={cell.level % 2 === 0 ? `rgba(59, 91, 219, ${alpha.toFixed(3)})` : `rgba(99, 132, 255, ${(alpha * 0.85).toFixed(3)})`}
              />
            )
          })}

          {/* Axes */}
          <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="currentColor" strokeOpacity="0.22" strokeDasharray="3 3" />
          <line x1={W / 2} y1="0" x2={W / 2} y2={H} stroke="currentColor" strokeOpacity="0.22" strokeDasharray="3 3" />

          {/* Analytical / Global Min marker */}
          {surface === 'nonconvex' ? (
            <>
              <circle cx={toSvgX(1.35)} cy={toSvgY(0.2)} r="5" fill="none" stroke="#10b981" strokeWidth="2" />
              <text x={toSvgX(1.35) + 8} y={toSvgY(0.2) + 4} fontSize="10" fontWeight="700" fill="#10b981">全域最低</text>
              <circle cx={toSvgX(-1.45)} cy={toSvgY(-0.45)} r="4" fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="2 2" />
              <text x={toSvgX(-1.45) - 48} y={toSvgY(-0.45) + 14} fontSize="10" fontWeight="600" fill="#d97706">局部谷底</text>
            </>
          ) : (
            <g>
              <circle cx={toSvgX(0)} cy={toSvgY(0)} r="5" fill="none" stroke="#10b981" strokeWidth="2" />
              <text x={toSvgX(0) + 9} y={toSvgY(0) + 4} fontSize="10.5" fontWeight="700" fill="#10b981">θ* (最小值)</text>
            </g>
          )}

          {/* Trajectories */}
          <polyline points={toPolyline(state.gd)} fill="none" stroke="#d94848" strokeWidth="2.4" />
          <polyline points={toPolyline(state.mom)} fill="none" stroke="#3b5bdb" strokeWidth="2.4" />
          <polyline points={toPolyline(state.adam)} fill="none" stroke="#19946b" strokeWidth="2.6" />

          {/* Step dots on GD */}
          {state.gd.map((p, i) => (
            <circle key={`gd-${i}`} cx={toSvgX(p.x)} cy={toSvgY(p.y)} r={i === state.gd.length - 1 ? 5 : 2.2} fill="#d94848" />
          ))}
          <circle cx={toSvgX(lastMom.x)} cy={toSvgY(lastMom.y)} r="5" fill="#3b5bdb" stroke="#fff" strokeWidth="1.4" />
          <circle cx={toSvgX(lastAdam.x)} cy={toSvgY(lastAdam.y)} r="5" fill="#19946b" stroke="#fff" strokeWidth="1.4" />

          {/* Start point marker */}
          <circle cx={toSvgX(startPt.x)} cy={toSvgY(startPt.y)} r="6" fill="#0f172a" stroke="#fff" strokeWidth="2" />
          <text x={toSvgX(startPt.x) + 9} y={toSvgY(startPt.y) - 8} fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
            起點 θ₀
          </text>

          {/* Top-right Iteration & Legend badge */}
          <g transform="translate(14, 14)">
            <rect width="170" height="72" rx="8" fill="var(--bg-surface)" fillOpacity="0.92" stroke="var(--border-subtle)" />
            <text x="12" y="19" fontSize="10.5" fontWeight="700" fill="var(--text-primary)" className="mono">
              迭代步數 Step: {state.step} / 65
            </text>
            <circle cx="18" cy="34" r="4" fill="#d94848" />
            <text x="28" y="38" fontSize="10.5" fill="var(--text-secondary)">標準 GD</text>
            <circle cx="18" cy="49" r="4" fill="#3b5bdb" />
            <text x="28" y="53" fontSize="10.5" fill="var(--text-secondary)">Momentum 動量</text>
            <circle cx="18" cy="64" r="4" fill="#19946b" />
            <text x="28" y="68" fontSize="10.5" fill="var(--text-secondary)">Adam 自適應</text>
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
