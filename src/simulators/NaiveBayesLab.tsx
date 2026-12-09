import { useCallback, useMemo, useRef, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface NBSample {
  x1: number
  x2: number
  c: 0 | 1
}

const INIT_DATA: NBSample[] = [
  // Class 0 (Crimson) centered around (-1.3, 0.8)
  { x1: -2.1, x2: 1.4, c: 0 },
  { x1: -1.6, x2: 0.4, c: 0 },
  { x1: -1.3, x2: 1.6, c: 0 },
  { x1: -0.9, x2: 0.9, c: 0 },
  { x1: -1.8, x2: -0.1, c: 0 },
  { x1: -0.6, x2: 1.3, c: 0 },
  { x1: -1.1, x2: 0.2, c: 0 },
  { x1: -2.3, x2: 0.7, c: 0 },
  { x1: -0.4, x2: 0.6, c: 0 },
  // Class 1 (Blue) centered around (1.2, -0.7)
  { x1: 0.6, x2: -0.2, c: 1 },
  { x1: 1.1, x2: -1.1, c: 1 },
  { x1: 1.7, x2: -0.5, c: 1 },
  { x1: 2.2, x2: -1.3, c: 1 },
  { x1: 0.9, x2: -1.7, c: 1 },
  { x1: 1.5, x2: 0.2, c: 1 },
  { x1: 1.9, x2: -0.8, c: 1 },
  { x1: 0.3, x2: -1.0, c: 1 },
  { x1: 1.3, x2: -1.5, c: 1 },
]

const W = 600
const H = 370
const PLOT = { x: 40, y: 120, w: 520, h: 225 }

const toSvgX = (x: number) => PLOT.x + ((x + 3.2) / 6.4) * PLOT.w
const toSvgY = (y: number) => PLOT.y + PLOT.h - ((y + 2.6) / 5.2) * PLOT.h
const fromSvgX = (sx: number) => ((sx - PLOT.x) / PLOT.w) * 6.4 - 3.2
const fromSvgY = (sy: number) => ((PLOT.y + PLOT.h - sy) / PLOT.h) * 5.2 - 2.6

function gauss(x: number, mu: number, std: number) {
  const s = Math.max(0.25, std)
  return Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI))
}

function classStats(pts: NBSample[]) {
  const n = pts.length || 1
  const m1 = pts.reduce((s, p) => s + p.x1, 0) / n
  const m2 = pts.reduce((s, p) => s + p.x2, 0) / n
  const s1 = Math.sqrt(pts.reduce((s, p) => s + (p.x1 - m1) ** 2, 0) / n + 0.08)
  const s2 = Math.sqrt(pts.reduce((s, p) => s + (p.x2 - m2) ** 2, 0) / n + 0.08)
  return { m1, m2, s1, s2, count: pts.length }
}

export function NaiveBayesLab() {
  const [query, setQuery] = useState({ x1: 0.1, x2: 0.15 })
  const [prior0Weight, setPrior0Weight] = useState(0.5)
  const draggingRef = useRef(false)

  const stats = useMemo(() => {
    const c0 = classStats(INIT_DATA.filter((d) => d.c === 0))
    const c1 = classStats(INIT_DATA.filter((d) => d.c === 1))
    return { c0, c1 }
  }, [])

  const evalPoint = useCallback(
    (x1: number, x2: number) => {
      const p0Prior = prior0Weight
      const p1Prior = 1 - prior0Weight
      const lx1_0 = gauss(x1, stats.c0.m1, stats.c0.s1)
      const lx2_0 = gauss(x2, stats.c0.m2, stats.c0.s2)
      const lx1_1 = gauss(x1, stats.c1.m1, stats.c1.s1)
      const lx2_1 = gauss(x2, stats.c1.m2, stats.c1.s2)
      const joint0 = p0Prior * lx1_0 * lx2_0
      const joint1 = p1Prior * lx1_1 * lx2_1
      const evidence = joint0 + joint1 + 1e-12
      return {
        p0Prior,
        p1Prior,
        lx1_0,
        lx2_0,
        lx1_1,
        lx2_1,
        post0: joint0 / evidence,
        post1: joint1 / evidence,
      }
    },
    [prior0Weight, stats],
  )

  const qRes = useMemo(() => evalPoint(query.x1, query.x2), [query, evalPoint])

  // Decision field cells
  const fieldCells = useMemo(() => {
    const cols = 38
    const rows = 18
    const cw = PLOT.w / cols
    const ch = PLOT.h / rows
    const out: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x1 = -3.2 + ((c + 0.5) / cols) * 6.4
        const x2 = 2.6 - ((r + 0.5) / rows) * 5.2
        const res = evalPoint(x1, x2)
        const conf = Math.abs(res.post0 - 0.5) * 0.42
        out.push({
          x: PLOT.x + c * cw,
          y: PLOT.y + r * ch,
          w: cw + 0.7,
          h: ch + 0.7,
          fill: res.post0 >= 0.5 ? `rgba(217,72,72,${conf.toFixed(3)})` : `rgba(43,76,140,${conf.toFixed(3)})`,
        })
      }
    }
    return out
  }, [evalPoint])

  const updateQueryFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    if (sy < PLOT.y - 8) return
    const x1 = Math.max(-3.0, Math.min(3.0, fromSvgX(sx)))
    const x2 = Math.max(-2.4, Math.min(2.4, fromSvgY(sy)))
    setQuery({ x1, x2 })
  }

  const rxScale = PLOT.w / 6.4
  const ryScale = PLOT.h / 5.2

  return (
    <SvgExportFrame
      title="高斯單純貝氏分類器（拖曳紫色測試點 x*，即時展開條件獨立似然乘積）"
      subtitle="上方為附圖一條件獨立圖模型（c → x₁, x₂），下方為各類別軸對齊高斯分佈橢圓與後驗決策場"
      filename="1.4-naive-bayes.svg"
      onReset={() => {
        setQuery({ x1: 0.1, x2: 0.15 })
        setPrior0Weight(0.5)
      }}
      footer={
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">調整先驗機率 Prior：P(紅類) vs P(藍類)</span>
              <strong>
                <span className="text-rose-600">{(prior0Weight * 100).toFixed(0)}%</span> /{' '}
                <span className="text-indigo-600">{((1 - prior0Weight) * 100).toFixed(0)}%</span>
              </strong>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={prior0Weight}
              onChange={(e) => setPrior0Weight(Number(e.target.value))}
              className="w-full"
            />
          </label>

          {/* Posterior probability bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-rose-600 dark:text-rose-400">
                紅類後驗 P(c=紅 | x*) = {(qRes.post0 * 100).toFixed(1)}%
              </span>
              <span className="text-indigo-600 dark:text-indigo-400">
                藍類後驗 P(c=藍 | x*) = {(qRes.post1 * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
              <div className="bg-rose-500 transition-all duration-150" style={{ width: `${qRes.post0 * 100}%` }} />
              <div className="bg-indigo-600 transition-all duration-150" style={{ width: `${qRes.post1 * 100}%` }} />
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`P(\text{紅}|\mathbf{x}^*) \propto (${qRes.p0Prior.toFixed(2)})(${qRes.lx1_0.toFixed(3)})(${qRes.lx2_0.toFixed(3)}) \quad\text{vs}\quad P(\text{藍}|\mathbf{x}^*) \propto (${qRes.p1Prior.toFixed(2)})(${qRes.lx1_1.toFixed(3)})(${qRes.lx2_1.toFixed(3)})`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none select-none cursor-crosshair"
          onPointerDown={(e) => {
            draggingRef.current = true
            updateQueryFromPointer(e)
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateQueryFromPointer(e)
          }}
          onPointerUp={() => (draggingRef.current = false)}
          onPointerLeave={() => (draggingRef.current = false)}
        >
          <defs>
            <marker id="nb-dag-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#64748b" />
            </marker>
          </defs>

          {/* Top panel: Conditional Independence Graphical Model (Figure 1 inspired) */}
          <rect x="40" y="10" width="520" height="96" rx="10" fill="var(--bg-surface)" fillOpacity="0.88" stroke="var(--border-subtle)" />
          <text x="54" y="29" fontSize="10.5" fontWeight="700" fill="var(--text-secondary)">
            條件獨立圖模型（即時似然 P(xᵢ|c)）
          </text>

          {/* DAG Edges */}
          <line x1="286" y1="42" x2="218" y2="74" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#nb-dag-arr)" />
          <line x1="314" y1="42" x2="382" y2="74" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#nb-dag-arr)" />

          {/* Split Class node C */}
          <path d="M 300 18 A 16 16 0 0 0 300 50 Z" fill="#d94848" />
          <path d="M 300 18 A 16 16 0 0 1 300 50 Z" fill="#2b4c8c" />
          <circle cx="300" cy="34" r="16" fill="none" stroke="var(--text-primary)" strokeWidth="1.4" />
          <text x="300" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">c</text>

          {/* Feature x1 node & readouts */}
          <circle cx="204" cy="82" r="14" fill="#19946b" stroke="#0f5132" strokeWidth="1.4" />
          <text x="204" y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">x₁</text>
          <text x="182" y="76" textAnchor="end" fontSize="10" fontWeight="600" fill="#d94848" className="mono">
            紅:{qRes.lx1_0.toFixed(3)}
          </text>
          <text x="182" y="92" textAnchor="end" fontSize="10" fontWeight="600" fill="#2b4c8c" className="mono">
            藍:{qRes.lx1_1.toFixed(3)}
          </text>

          {/* Feature x2 node & readouts */}
          <circle cx="396" cy="82" r="14" fill="#7c3aed" stroke="#4c1d95" strokeWidth="1.4" />
          <text x="396" y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">x₂</text>
          <text x="418" y="76" fontSize="10" fontWeight="600" fill="#d94848" className="mono">
            紅:{qRes.lx2_0.toFixed(3)}
          </text>
          <text x="418" y="92" fontSize="10" fontWeight="600" fill="#2b4c8c" className="mono">
            藍:{qRes.lx2_1.toFixed(3)}
          </text>

          {/* Bottom 2D Gaussian Contour Plot */}
          {fieldCells.map((cell, i) => (
            <rect key={i} x={cell.x} y={cell.y} width={cell.w} height={cell.h} fill={cell.fill} />
          ))}
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />

          {/* Axis-aligned Gaussian 1σ and 2σ ellipses (reflecting independence!) */}
          <ellipse
            cx={toSvgX(stats.c0.m1)}
            cy={toSvgY(stats.c0.m2)}
            rx={stats.c0.s1 * rxScale}
            ry={stats.c0.s2 * ryScale}
            fill="none"
            stroke="#d94848"
            strokeWidth="1.8"
          />
          <ellipse
            cx={toSvgX(stats.c0.m1)}
            cy={toSvgY(stats.c0.m2)}
            rx={stats.c0.s1 * 2 * rxScale}
            ry={stats.c0.s2 * 2 * ryScale}
            fill="none"
            stroke="#d94848"
            strokeWidth="1.2"
            strokeDasharray="4 3"
            strokeOpacity="0.7"
          />
          <ellipse
            cx={toSvgX(stats.c1.m1)}
            cy={toSvgY(stats.c1.m2)}
            rx={stats.c1.s1 * rxScale}
            ry={stats.c1.s2 * ryScale}
            fill="none"
            stroke="#2b4c8c"
            strokeWidth="1.8"
          />
          <ellipse
            cx={toSvgX(stats.c1.m1)}
            cy={toSvgY(stats.c1.m2)}
            rx={stats.c1.s1 * 2 * rxScale}
            ry={stats.c1.s2 * 2 * ryScale}
            fill="none"
            stroke="#2b4c8c"
            strokeWidth="1.2"
            strokeDasharray="4 3"
            strokeOpacity="0.7"
          />

          {/* Training points */}
          {INIT_DATA.map((d, i) =>
            d.c === 0 ? (
              <circle key={i} cx={toSvgX(d.x1)} cy={toSvgY(d.x2)} r="4.5" fill="#d94848" stroke="#fff" strokeWidth="1.2" />
            ) : (
              <polygon
                key={i}
                points={`${toSvgX(d.x1)},${toSvgY(d.x2) - 5.5} ${toSvgX(d.x1) - 5},${toSvgY(d.x2) + 4.5} ${toSvgX(d.x1) + 5},${toSvgY(d.x2) + 4.5}`}
                fill="#2b4c8c"
                stroke="#fff"
                strokeWidth="1.2"
              />
            ),
          )}

          {/* Draggable Query Point x* */}
          <g>
            <line
              x1={toSvgX(query.x1)}
              y1={PLOT.y}
              x2={toSvgX(query.x1)}
              y2={PLOT.y + PLOT.h}
              stroke="#7c3aed"
              strokeOpacity="0.35"
              strokeDasharray="3 3"
            />
            <line
              x1={PLOT.x}
              y1={toSvgY(query.x2)}
              x2={PLOT.x + PLOT.w}
              y2={toSvgY(query.x2)}
              stroke="#7c3aed"
              strokeOpacity="0.35"
              strokeDasharray="3 3"
            />
            <circle cx={toSvgX(query.x1)} cy={toSvgY(query.x2)} r="12" fill="#7c3aed" fillOpacity="0.18" />
            <circle cx={toSvgX(query.x1)} cy={toSvgY(query.x2)} r="6.5" fill="#7c3aed" stroke="#fff" strokeWidth="2" />
            <text
              x={toSvgX(query.x1) + 12}
              y={toSvgY(query.x2) - 8}
              fontSize="11.5"
              fontWeight="700"
              fill="#7c3aed"
              className="mono"
            >
              x* ({query.x1.toFixed(2)}, {query.x2.toFixed(2)})
            </text>
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
