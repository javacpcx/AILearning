import { useMemo, useRef, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type Mode = 'dot' | 'matrix'

const W = 600
const H = 380
const CX = W / 2
const CY = H / 2
const SCALE = 54

const toSvgX = (x: number) => CX + x * SCALE
const toSvgY = (y: number) => CY - y * SCALE
const fromSvgX = (sx: number) => (sx - CX) / SCALE
const fromSvgY = (sy: number) => (CY - sy) / SCALE

export function VectorSpaceLab() {
  const [mode, setMode] = useState<Mode>('dot')

  // Mode A: Draggable vectors a and b
  const [vecA, setVecA] = useState({ x: 2.2, y: 2.0 })
  const [vecB, setVecB] = useState({ x: 3.1, y: 0.6 })
  const draggingRef = useRef<'a' | 'b' | null>(null)

  // Mode B: 2x2 Matrix [[m00, m01], [m10, m11]]
  const [mat, setMat] = useState({ a: 1.5, b: 0.6, c: 0.3, d: 1.2 })

  const dotStats = useMemo(() => {
    const dot = vecA.x * vecB.x + vecA.y * vecB.y
    const normA = Math.hypot(vecA.x, vecA.y)
    const normB = Math.hypot(vecB.x, vecB.y)
    const cos = normA > 1e-6 && normB > 1e-6 ? Math.max(-1, Math.min(1, dot / (normA * normB))) : 0
    const deg = (Math.acos(cos) * 180) / Math.PI
    // Projection of A onto B
    const projScalar = normB > 1e-6 ? dot / (normB * normB) : 0
    const proj = { x: projScalar * vecB.x, y: projScalar * vecB.y }
    return { dot, normA, normB, cos, deg, proj }
  }, [vecA, vecB])

  const eigenStats = useMemo(() => {
    const { a, b, c, d } = mat
    const tr = a + d
    const det = a * d - b * c
    const disc = tr * tr - 4 * det
    const eigenVectors: Array<{ lambda: number; vx: number; vy: number }> = []

    if (disc >= 0) {
      const sqrtD = Math.sqrt(disc)
      const lambdas = [(tr + sqrtD) / 2, (tr - sqrtD) / 2]
      for (const lam of lambdas) {
        let vx = 1
        let vy = 0
        if (Math.abs(b) > 1e-5) {
          vx = b
          vy = lam - a
        } else if (Math.abs(c) > 1e-5) {
          vx = lam - d
          vy = c
        } else {
          vx = Math.abs(lam - a) < Math.abs(lam - d) ? 1 : 0
          vy = vx === 1 ? 0 : 1
        }
        const len = Math.hypot(vx, vy)
        if (len > 1e-6) {
          eigenVectors.push({ lambda: lam, vx: vx / len, vy: vy / len })
        }
      }
    }
    return { tr, det, disc, eigenVectors }
  }, [mat])

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const x = Math.round(Math.max(-4.8, Math.min(4.8, fromSvgX(sx))) * 10) / 10
    const y = Math.round(Math.max(-3.1, Math.min(3.1, fromSvgY(sy))) * 10) / 10
    if (draggingRef.current === 'a') setVecA({ x, y })
    else setVecB({ x, y })
  }

  const handleReset = () => {
    if (mode === 'dot') {
      setVecA({ x: 2.2, y: 2.0 })
      setVecB({ x: 3.1, y: 0.6 })
    } else {
      setMat({ a: 1.5, b: 0.6, c: 0.3, d: 1.2 })
    }
  }

  const transformPt = (x: number, y: number) => ({
    x: mat.a * x + mat.b * y,
    y: mat.c * x + mat.d * y,
  })

  // Angle arc path for Mode A
  const angleArcPath = useMemo(() => {
    const r = 34
    const angA = Math.atan2(-vecA.y, vecA.x)
    const angB = Math.atan2(-vecB.y, vecB.x)
    let diff = angA - angB
    while (diff > Math.PI) diff -= 2 * Math.PI
    while (diff < -Math.PI) diff += 2 * Math.PI
    const x1 = CX + r * Math.cos(angB)
    const y1 = CY + r * Math.sin(angB)
    const x2 = CX + r * Math.cos(angB + diff)
    const y2 = CY + r * Math.sin(angB + diff)
    const sweep = diff >= 0 ? 1 : 0
    return `M ${CX} ${CY} L ${x1} ${y1} A ${r} ${r} 0 0 ${sweep} ${x2} ${y2} Z`
  }, [vecA, vecB])

  return (
    <SvgExportFrame
      title={
        mode === 'dot'
          ? '向量內積與餘弦相似度模擬器（拖曳向量端點即時觀察）'
          : '2×2 矩陣線性變換與特徵向量視覺化'
      }
      subtitle={
        mode === 'dot'
          ? '拖動藍色向量 a 與紅色向量 b 的端點圓球，觀察投影長度、夾角 θ 與餘弦相似度變化'
          : '調整矩陣元素觀察網格拉伸、單位面積縮放 det(A) 與方向不變的特徵向量軸'
      }
      filename={mode === 'dot' ? '0.1-vector-dot-product.svg' : '0.1-linear-transform-eigen.svg'}
      onReset={handleReset}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('dot')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
              mode === 'dot' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            內積與餘弦
          </button>
          <button
            type="button"
            onClick={() => setMode('matrix')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
              mode === 'matrix' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            矩陣變換與特徵軸
          </button>
        </div>
      }
      footer={
        mode === 'dot' ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">內積 a · b</div>
                <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                  {dotStats.dot.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">餘弦相似度 cos θ</div>
                <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                  {dotStats.cos.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">夾角 θ</div>
                <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                  {dotStats.deg.toFixed(1)}°
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">向量長度 ‖a‖ / ‖b‖</div>
                <div className="text-sm font-bold font-mono-code text-[var(--text-primary)]">
                  {dotStats.normA.toFixed(2)} / {dotStats.normB.toFixed(2)}
                </div>
              </div>
            </div>
            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\mathbf{a}\cdot\mathbf{b} = (${vecA.x.toFixed(1)})(${vecB.x.toFixed(1)}) + (${vecA.y.toFixed(1)})(${vecB.y.toFixed(1)}) = ${dotStats.dot.toFixed(2)}`}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Presets */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-secondary)] font-medium">預設矩陣：</span>
              {[
                { label: '對稱拉伸（實特徵軸）', v: { a: 1.5, b: 0.6, c: 0.3, d: 1.2 } },
                { label: '水平剪切（Shear）', v: { a: 1, b: 1.1, c: 0, d: 1 } },
                { label: '45° 旋轉（複數特徵值）', v: { a: 0.71, b: -0.71, c: 0.71, d: 0.71 } },
                { label: '奇異壓扁（det = 0）', v: { a: 1.4, b: 0.7, c: 0.8, d: 0.4 } },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setMat(p.v)}
                  className="px-2 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-indigo-400 text-[var(--text-primary)] cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
            {/* Matrix element sliders */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {(
                [
                  ['a', 'a₁₁ (îₓ)', mat.a],
                  ['b', 'a₁₂ (ĵₓ)', mat.b],
                  ['c', 'a₂₁ (îᵧ)', mat.c],
                  ['d', 'a₂₂ (ĵᵧ)', mat.d],
                ] as const
              ).map(([key, label, val]) => (
                <label key={key} className="space-y-1">
                  <div className="flex justify-between font-mono-code">
                    <span className="text-[var(--text-secondary)]">{label}</span>
                    <span className="font-bold text-[var(--text-primary)]">{val.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={2}
                    step={0.05}
                    value={val}
                    onChange={(e) => setMat((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                    className="w-full"
                  />
                </label>
              ))}
            </div>
            {/* Determinant & Eigenvalues readout */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
              <span className="font-mono-code">
                det(A) = <strong className="text-amber-600 dark:text-amber-400">{eigenStats.det.toFixed(2)}</strong>（單位面積倍率）
              </span>
              {eigenStats.eigenVectors.length > 0 ? (
                <span className="font-mono-code text-violet-600 dark:text-violet-400">
                  實特徵值：λ₁ = {eigenStats.eigenVectors[0].lambda.toFixed(2)}
                  {eigenStats.eigenVectors[1] ? `, λ₂ = ${eigenStats.eigenVectors[1].lambda.toFixed(2)}` : ''}
                </span>
              ) : (
                <span className="text-rose-500 font-medium">
                  判別式 &lt; 0：純旋轉無實特徵軸（複數特徵值）
                </span>
              )}
            </div>
          </div>
        )
      }
    >
      {(svgRef) => (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={() => (draggingRef.current = null)}
          onPointerLeave={() => (draggingRef.current = null)}
        >
          <defs>
            <marker id="vs-arr-a" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#3b5bdb" />
            </marker>
            <marker id="vs-arr-b" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#d94848" />
            </marker>
            <marker id="vs-arr-g" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#19946b" />
            </marker>
          </defs>

          {/* Base coordinate grid */}
          {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={toSvgX(gx)}
              y1={0}
              x2={toSvgX(gx)}
              y2={H}
              stroke="currentColor"
              strokeOpacity={gx === 0 ? 0.4 : 0.1}
              strokeWidth={gx === 0 ? 1.5 : 1}
            />
          ))}
          {[-3, -2, -1, 0, 1, 2, 3].map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={0}
              y1={toSvgY(gy)}
              x2={W}
              y2={toSvgY(gy)}
              stroke="currentColor"
              strokeOpacity={gy === 0 ? 0.4 : 0.1}
              strokeWidth={gy === 0 ? 1.5 : 1}
            />
          ))}

          {mode === 'dot' ? (
            <>
              {/* Angle sector */}
              <path d={angleArcPath} fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeWidth="1.2" />

              {/* Projection of A onto B */}
              <line
                x1={toSvgX(vecA.x)}
                y1={toSvgY(vecA.y)}
                x2={toSvgX(dotStats.proj.x)}
                y2={toSvgY(dotStats.proj.y)}
                stroke="#19946b"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <line
                x1={CX}
                y1={CY}
                x2={toSvgX(dotStats.proj.x)}
                y2={toSvgY(dotStats.proj.y)}
                stroke="#19946b"
                strokeWidth="4"
                strokeOpacity="0.45"
                strokeLinecap="round"
              />
              <circle cx={toSvgX(dotStats.proj.x)} cy={toSvgY(dotStats.proj.y)} r="4" fill="#19946b" />

              {/* Vector A */}
              <line
                x1={CX}
                y1={CY}
                x2={toSvgX(vecA.x)}
                y2={toSvgY(vecA.y)}
                stroke="#3b5bdb"
                strokeWidth="3"
                markerEnd="url(#vs-arr-a)"
              />
              {/* Vector B */}
              <line
                x1={CX}
                y1={CY}
                x2={toSvgX(vecB.x)}
                y2={toSvgY(vecB.y)}
                stroke="#d94848"
                strokeWidth="3"
                markerEnd="url(#vs-arr-b)"
              />

              {/* Draggable handles */}
              <g
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={() => (draggingRef.current = 'a')}
              >
                <circle cx={toSvgX(vecA.x)} cy={toSvgY(vecA.y)} r="13" fill="#3b5bdb" fillOpacity="0.16" />
                <circle cx={toSvgX(vecA.x)} cy={toSvgY(vecA.y)} r="6" fill="#3b5bdb" stroke="#fff" strokeWidth="2" />
                <text
                  x={toSvgX(vecA.x) + 12}
                  y={toSvgY(vecA.y) - 10}
                  fontSize="12"
                  fontWeight="700"
                  fill="#3b5bdb"
                  className="mono"
                >
                  a ({vecA.x.toFixed(1)}, {vecA.y.toFixed(1)})
                </text>
              </g>

              <g
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={() => (draggingRef.current = 'b')}
              >
                <circle cx={toSvgX(vecB.x)} cy={toSvgY(vecB.y)} r="13" fill="#d94848" fillOpacity="0.16" />
                <circle cx={toSvgX(vecB.x)} cy={toSvgY(vecB.y)} r="6" fill="#d94848" stroke="#fff" strokeWidth="2" />
                <text
                  x={toSvgX(vecB.x) + 12}
                  y={toSvgY(vecB.y) + 16}
                  fontSize="12"
                  fontWeight="700"
                  fill="#d94848"
                  className="mono"
                >
                  b ({vecB.x.toFixed(1)}, {vecB.y.toFixed(1)})
                </text>
              </g>
            </>
          ) : (
            <>
              {/* Transformed grid lines */}
              {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
                const p1 = transformPt(k, -4)
                const p2 = transformPt(k, 4)
                const q1 = transformPt(-4, k)
                const q2 = transformPt(4, k)
                return (
                  <g key={`tg-${k}`}>
                    <line
                      x1={toSvgX(p1.x)}
                      y1={toSvgY(p1.y)}
                      x2={toSvgX(p2.x)}
                      y2={toSvgY(p2.y)}
                      stroke="#3b5bdb"
                      strokeOpacity={k === 0 ? 0.55 : 0.25}
                      strokeWidth={k === 0 ? 1.8 : 1}
                    />
                    <line
                      x1={toSvgX(q1.x)}
                      y1={toSvgY(q1.y)}
                      x2={toSvgX(q2.x)}
                      y2={toSvgY(q2.y)}
                      stroke="#3b5bdb"
                      strokeOpacity={k === 0 ? 0.55 : 0.25}
                      strokeWidth={k === 0 ? 1.8 : 1}
                    />
                  </g>
                )
              })}

              {/* Shaded transformed unit square (det area) */}
              {(() => {
                const o = transformPt(0, 0)
                const i = transformPt(1, 0)
                const ij = transformPt(1, 1)
                const j = transformPt(0, 1)
                return (
                  <polygon
                    points={`${toSvgX(o.x)},${toSvgY(o.y)} ${toSvgX(i.x)},${toSvgY(i.y)} ${toSvgX(ij.x)},${toSvgY(ij.y)} ${toSvgX(j.x)},${toSvgY(j.y)}`}
                    fill="rgba(217,119,6,0.2)"
                    stroke="#d97706"
                    strokeWidth="1.5"
                  />
                )
              })()}

              {/* Real Eigenvector Invariant Lines */}
              {eigenStats.eigenVectors.map((ev, idx) => {
                const p1 = { x: -ev.vx * 6, y: -ev.vy * 6 }
                const p2 = { x: ev.vx * 6, y: ev.vy * 6 }
                const tip = { x: ev.vx * ev.lambda, y: ev.vy * ev.lambda }
                return (
                  <g key={`ev-${idx}`}>
                    <line
                      x1={toSvgX(p1.x)}
                      y1={toSvgY(p1.y)}
                      x2={toSvgX(p2.x)}
                      y2={toSvgY(p2.y)}
                      stroke="#7c3aed"
                      strokeWidth="1.6"
                      strokeDasharray="6 4"
                      strokeOpacity="0.8"
                    />
                    <circle cx={toSvgX(tip.x)} cy={toSvgY(tip.y)} r="4.5" fill="#7c3aed" />
                    <text
                      x={toSvgX(tip.x) + 8}
                      y={toSvgY(tip.y) - 6}
                      fontSize="10.5"
                      fontWeight="700"
                      fill="#7c3aed"
                      className="mono"
                    >
                      v{idx + 1} (λ={ev.lambda.toFixed(2)})
                    </text>
                  </g>
                )
              })}

              {/* Transformed basis i-hat and j-hat */}
              <line
                x1={CX}
                y1={CY}
                x2={toSvgX(mat.a)}
                y2={toSvgY(mat.c)}
                stroke="#19946b"
                strokeWidth="3"
                markerEnd="url(#vs-arr-g)"
              />
              <line
                x1={CX}
                y1={CY}
                x2={toSvgX(mat.b)}
                y2={toSvgY(mat.d)}
                stroke="#d94848"
                strokeWidth="3"
                markerEnd="url(#vs-arr-b)"
              />
              <text x={toSvgX(mat.a) + 8} y={toSvgY(mat.c) - 6} fontSize="12" fontWeight="700" fill="#19946b">
                Aî
              </text>
              <text x={toSvgX(mat.b) + 8} y={toSvgY(mat.d) - 6} fontSize="12" fontWeight="700" fill="#d94848">
                Aĵ
              </text>
            </>
          )}
        </svg>
      )}
    </SvgExportFrame>
  )
}
