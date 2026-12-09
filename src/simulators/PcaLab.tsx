import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt {
  x: number
  y: number
}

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

const INIT_PTS: Pt[] = (() => {
  const rng = mulberry32(314)
  const randn = () => {
    const u = Math.max(1e-6, rng())
    const v = rng()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  const pts: Pt[] = []
  const ang = (28 * Math.PI) / 180
  for (let i = 0; i < 28; i++) {
    const u = randn() * 1.9
    const v = randn() * 0.55
    pts.push({
      x: Math.max(-4.2, Math.min(4.2, u * Math.cos(ang) - v * Math.sin(ang))),
      y: Math.max(-2.8, Math.min(2.8, u * Math.sin(ang) + v * Math.cos(ang))),
    })
  }
  return pts
})()

const W = 600
const H = 360
const CX = W / 2
const CY = H / 2
const SCALE = 58
const toX = (x: number) => CX + x * SCALE
const toY = (y: number) => CY - y * SCALE
const fromX = (sx: number) => (sx - CX) / SCALE
const fromY = (sy: number) => (CY - sy) / SCALE

export function PcaLab() {
  const [pts, setPts] = useState<Pt[]>(INIT_PTS)
  const [angleDeg, setAngleDeg] = useState(65)
  const [showErrors, setShowErrors] = useState(true)

  const pca = useMemo(() => {
    const n = pts.length || 1
    const mx = pts.reduce((s, p) => s + p.x, 0) / n
    const my = pts.reduce((s, p) => s + p.y, 0) / n
    let cxx = 0
    let cxy = 0
    let cyy = 0
    for (const p of pts) {
      const dx = p.x - mx
      const dy = p.y - my
      cxx += (dx * dx) / n
      cxy += (dx * dy) / n
      cyy += (dy * dy) / n
    }
    const tr = cxx + cyy
    const det = cxx * cyy - cxy * cxy
    const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det))
    const l1 = tr / 2 + disc
    const l2 = Math.max(0, tr / 2 - disc)
    let pc1Angle = 0.5 * Math.atan2(2 * cxy, cxx - cyy)
    if (pc1Angle < 0) pc1Angle += Math.PI
    const pc1Deg = (pc1Angle * 180) / Math.PI
    const v1 = { x: Math.cos(pc1Angle), y: Math.sin(pc1Angle) }
    const v2 = { x: -Math.sin(pc1Angle), y: Math.cos(pc1Angle) }
    return { mx, my, cxx, cxy, cyy, l1, l2, totalVar: l1 + l2, pc1Deg, v1, v2 }
  }, [pts])

  const projStats = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180
    const ux = Math.cos(rad)
    const uy = Math.sin(rad)
    let projVar = 0
    let reconErr = 0
    const projections = pts.map((p) => {
      const dx = p.x - pca.mx
      const dy = p.y - pca.my
      const z = dx * ux + dy * uy
      const px = pca.mx + z * ux
      const py = pca.my + z * uy
      projVar += (z * z) / pts.length
      reconErr += ((p.x - px) ** 2 + (p.y - py) ** 2) / pts.length
      return { px, py, z }
    })
    const ratio = pca.totalVar > 1e-6 ? projVar / pca.totalVar : 1
    return { ux, uy, projVar, reconErr, ratio, projections }
  }, [pts, angleDeg, pca])

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const x = Math.max(-4.4, Math.min(4.4, fromX(sx)))
    const y = Math.max(-2.8, Math.min(2.8, fromY(sy)))
    setPts((prev) => [...prev, { x, y }])
  }

  const isLocked = Math.abs(angleDeg - pca.pc1Deg) < 1.2

  return (
    <SvgExportFrame
      title="主成分分析（PCA）旋轉投影軸模擬（點擊畫布可新增樣本點）"
      subtitle="拖動投影軸角度 θ 觀察橘點變異數與紅虛線重建誤差的消長，按「鎖定 PC1」瞬間對齊最大特徵向量"
      filename="4.1-pca-projection.svg"
      onReset={() => {
        setPts(INIT_PTS)
        setAngleDeg(65)
        setShowErrors(true)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAngleDeg(Math.round(pca.pc1Deg * 10) / 10)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            鎖定最佳 PC1 ({pca.pc1Deg.toFixed(1)}°)
          </button>
          <label className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] cursor-pointer px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <input type="checkbox" checked={showErrors} onChange={(e) => setShowErrors(e.target.checked)} />
            誤差線
          </label>
        </div>
      }
      footer={
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">投影軸角度 θ（與最佳 PC1 = {pca.pc1Deg.toFixed(1)}° 對照）</span>
              <strong className={isLocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                θ = {angleDeg.toFixed(1)}° {isLocked ? '✓ 已對齊第一主成分 PC1！' : ''}
              </strong>
            </div>
            <input
              type="range"
              min={0}
              max={180}
              step={0.5}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full"
            />
          </label>

          {/* Variance Conservation Meter */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-amber-600 dark:text-amber-400">
                保留投影變異數 Var(z) = {projStats.projVar.toFixed(2)}（{(projStats.ratio * 100).toFixed(1)}%）
              </span>
              <span className="text-rose-600 dark:text-rose-400">
                損失重建誤差 MSE = {projStats.reconErr.toFixed(2)}（{((1 - projStats.ratio) * 100).toFixed(1)}%）
              </span>
            </div>
            <div className="h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
              <div className="bg-amber-500 transition-all duration-75" style={{ width: `${projStats.ratio * 100}%` }} />
              <div className="bg-rose-500 transition-all duration-75" style={{ width: `${(1 - projStats.ratio) * 100}%` }} />
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
            <MathFormula
              latex={String.raw`\lambda_1 = ${pca.l1.toFixed(2)}\;(\text{EVR}_1 = ${((pca.l1 / (pca.totalVar || 1)) * 100).toFixed(1)}\%),\quad \lambda_2 = ${pca.l2.toFixed(2)},\quad \text{Var}(z) + \text{MSE} = ${pca.totalVar.toFixed(2)}`}
            />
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
          <defs>
            <marker id="pca-arr-1" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#19946b" />
            </marker>
            <marker id="pca-arr-2" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#64748b" />
            </marker>
          </defs>

          {/* Axes */}
          <line x1="0" y1={CY} x2={W} y2={CY} stroke="currentColor" strokeOpacity="0.22" />
          <line x1={CX} y1="0" x2={CX} y2={H} stroke="currentColor" strokeOpacity="0.22" />

          {/* Active Rotating Projection Axis through centroid */}
          <line
            x1={toX(pca.mx - projStats.ux * 6)}
            y1={toY(pca.my - projStats.uy * 6)}
            x2={toX(pca.mx + projStats.ux * 6)}
            y2={toY(pca.my + projStats.uy * 6)}
            stroke="#d97706"
            strokeWidth="2.4"
          />

          {/* True PC1 & PC2 Eigenvectors from centroid */}
          <line
            x1={toX(pca.mx)}
            y1={toY(pca.my)}
            x2={toX(pca.mx + pca.v1.x * Math.sqrt(pca.l1) * 1.4)}
            y2={toY(pca.my + pca.v1.y * Math.sqrt(pca.l1) * 1.4)}
            stroke="#19946b"
            strokeWidth="2.8"
            markerEnd="url(#pca-arr-1)"
          />
          <line
            x1={toX(pca.mx)}
            y1={toY(pca.my)}
            x2={toX(pca.mx + pca.v2.x * Math.sqrt(pca.l2) * 1.4)}
            y2={toY(pca.my + pca.v2.y * Math.sqrt(pca.l2) * 1.4)}
            stroke="#64748b"
            strokeWidth="2"
            strokeDasharray="4 2"
            markerEnd="url(#pca-arr-2)"
          />
          <text
            x={toX(pca.mx + pca.v1.x * Math.sqrt(pca.l1) * 1.55)}
            y={toY(pca.my + pca.v1.y * Math.sqrt(pca.l1) * 1.55)}
            fontSize="11"
            fontWeight="700"
            fill="#19946b"
            className="mono"
          >
            PC1 (v₁)
          </text>

          {/* Orthogonal reconstruction error dashed red lines + Projected amber dots */}
          {pts.map((p, i) => {
            const pr = projStats.projections[i]
            return (
              <g key={`pr-${i}`}>
                {showErrors && (
                  <line
                    x1={toX(p.x)}
                    y1={toY(p.y)}
                    x2={toX(pr.px)}
                    y2={toY(pr.py)}
                    stroke="#d94848"
                    strokeOpacity="0.55"
                    strokeWidth="1.3"
                    strokeDasharray="3 2"
                  />
                )}
                <circle cx={toX(pr.px)} cy={toY(pr.py)} r="3.4" fill="#d97706" />
              </g>
            )
          })}

          {/* Original 2D points */}
          {pts.map((p, i) => (
            <circle key={`pt-${i}`} cx={toX(p.x)} cy={toY(p.y)} r="4.8" fill="#2b4c8c" stroke="#ffffff" strokeWidth="1.4" />
          ))}

          {/* Centroid */}
          <circle cx={toX(pca.mx)} cy={toY(pca.my)} r="5" fill="#19946b" stroke="#fff" strokeWidth="1.6" />
        </svg>
      )}
    </SvgExportFrame>
  )
}
