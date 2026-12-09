import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface PSample {
  x: number
  y: number
  label: 1 | -1
}

type DatasetKey = 'separable' | 'xor'

const DATASETS: Record<DatasetKey, PSample[]> = {
  separable: [
    { x: -2.4, y: 1.9, label: -1 },
    { x: -1.7, y: 2.3, label: -1 },
    { x: -1.2, y: 1.1, label: -1 },
    { x: -2.1, y: 0.4, label: -1 },
    { x: -0.5, y: 2.0, label: -1 },
    { x: -0.7, y: 0.9, label: -1 },
    { x: 0.2, y: 2.2, label: -1 },
    { x: 1.3, y: -0.6, label: 1 },
    { x: 2.1, y: 0.2, label: 1 },
    { x: 0.6, y: -1.4, label: 1 },
    { x: 1.8, y: -1.8, label: 1 },
    { x: 2.5, y: -0.9, label: 1 },
    { x: 0.9, y: -0.3, label: 1 },
    { x: -0.2, y: -1.6, label: 1 },
  ],
  xor: [
    { x: -1.7, y: 1.5, label: -1 },
    { x: -1.3, y: 1.9, label: -1 },
    { x: 1.6, y: -1.5, label: -1 },
    { x: 1.2, y: -1.9, label: -1 },
    { x: 1.5, y: 1.6, label: 1 },
    { x: 1.9, y: 1.2, label: 1 },
    { x: -1.6, y: -1.5, label: 1 },
    { x: -1.2, y: -1.9, label: 1 },
  ],
}

const W = 600
const H = 360
const toSvgX = (x: number) => 40 + ((x + 3.2) / 6.4) * 520
const toSvgY = (y: number) => 325 - ((y + 2.8) / 5.6) * 290

interface PState {
  w1: number
  w2: number
  b: number
  cursor: number
  updates: number
  epochs: number
  lastUpdatedIdx: number | null
  lastFormula: string
  converged: boolean
}

const INIT_WEIGHTS: PState = {
  w1: -0.35,
  w2: 0.85,
  b: 0.1,
  cursor: 0,
  updates: 0,
  epochs: 0,
  lastUpdatedIdx: null,
  lastFormula: String.raw`\text{按下「單步掃描」或「自動訓練」觀察感知器如何修正誤分類點}`,
  converged: false,
}

export function PerceptronLab() {
  const [dataset, setDataset] = useState<DatasetKey>('separable')
  const [eta, setEta] = useState(0.25)
  const [running, setRunning] = useState(false)
  const [st, setSt] = useState<PState>(INIT_WEIGHTS)

  const samples = DATASETS[dataset]

  const countErrors = useCallback(
    (w1: number, w2: number, b: number) =>
      samples.reduce((acc, s) => acc + (s.label * (w1 * s.x + w2 * s.y + b) <= 0 ? 1 : 0), 0),
    [samples],
  )

  const stepOnce = useCallback(() => {
    setSt((prev) => {
      const idx = prev.cursor % samples.length
      const s = samples[idx]
      const score = prev.w1 * s.x + prev.w2 * s.y + prev.b
      const misclassified = s.label * score <= 0
      let w1 = prev.w1
      let w2 = prev.w2
      let b = prev.b
      let updates = prev.updates
      let lastFormula = String.raw`\text{樣本 } \#${idx + 1}\; (y=${s.label > 0 ? '+1' : '-1'}):\; y(\mathbf{w}^T\mathbf{x}+w_0)=${(s.label * score).toFixed(2)} > 0 \;\text{（正確，不更新）}`

      if (misclassified) {
        w1 = prev.w1 + eta * s.label * s.x
        w2 = prev.w2 + eta * s.label * s.y
        b = prev.b + eta * s.label
        updates += 1
        lastFormula = String.raw`\text{誤分 } \#${idx + 1}:\; \mathbf{w} \leftarrow [${prev.w1.toFixed(2)}, ${prev.w2.toFixed(2)}] + (${eta})(${s.label > 0 ? '+1' : '-1'})[${s.x.toFixed(1)}, ${s.y.toFixed(1)}] = [${w1.toFixed(2)}, ${w2.toFixed(2)}]`
      }

      const nextCursor = prev.cursor + 1
      const errs = countErrors(w1, w2, b)
      return {
        w1,
        w2,
        b,
        cursor: nextCursor,
        updates,
        epochs: Math.floor(nextCursor / samples.length),
        lastUpdatedIdx: misclassified ? idx : null,
        lastFormula,
        converged: errs === 0,
      }
    })
  }, [samples, eta, countErrors])

  const isRunning = running && !st.converged && st.epochs < 18

  useEffect(() => {
    if (!isRunning) return
    const t = window.setInterval(stepOnce, 220)
    return () => window.clearInterval(t)
  }, [isRunning, stepOnce])

  const reset = (ds = dataset) => {
    setRunning(false)
    setDataset(ds)
    setSt(INIT_WEIGHTS)
  }

  const errorsNow = countErrors(st.w1, st.w2, st.b)

  // Compute line endpoints clipped to plot box [-3.2, 3.2] x [-2.8, 2.8]
  const lineCoords = (() => {
    if (Math.abs(st.w2) > 1e-4) {
      return {
        x1: toSvgX(-3.2),
        y1: toSvgY((-st.w1 * -3.2 - st.b) / st.w2),
        x2: toSvgX(3.2),
        y2: toSvgY((-st.w1 * 3.2 - st.b) / st.w2),
      }
    }
    const x0 = Math.abs(st.w1) > 1e-4 ? -st.b / st.w1 : 0
    return { x1: toSvgX(x0), y1: toSvgY(-2.8), x2: toSvgX(x0), y2: toSvgY(2.8) }
  })()

  return (
    <SvgExportFrame
      title="單層感知器學習模擬（逐點檢查誤分類並旋轉超平面）"
      subtitle="紅圈標示目前所有誤分類點，實心箭頭為法向量 w；切換 XOR 資料集親眼見證線性不可分困境"
      filename={`1.3-perceptron-${dataset}.svg`}
      onReset={() => reset()}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (st.converged || st.epochs >= 18) {
                setSt(INIT_WEIGHTS)
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停' : '自動訓練'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              stepOnce()
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-indigo-400 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            單步掃描
          </button>
        </div>
      }
      footer={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">資料集：</span>
              <button
                type="button"
                onClick={() => reset('separable')}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  dataset === 'separable'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                線性可分（必收斂）
              </button>
              <button
                type="button"
                onClick={() => reset('xor')}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  dataset === 'xor'
                    ? 'bg-rose-600 text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                XOR 交錯（永不收斂）
              </button>
            </div>
            <label className="flex items-center gap-2 font-mono-code">
              <span className="text-[var(--text-secondary)]">學習率 η:</span>
              <input type="range" min={0.05} max={0.6} step={0.05} value={eta} onChange={(e) => setEta(Number(e.target.value))} />
              <strong>{eta.toFixed(2)}</strong>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">目前誤分類點數</div>
              <div className={`text-sm font-bold font-mono-code ${errorsNow === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {errorsNow} / {samples.length} {errorsNow === 0 ? '✓ 已收斂' : ''}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">權重更新次數 / 輪次</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {st.updates} 次 / Epoch {st.epochs}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">當前權重 (w₁, w₂, w₀)</div>
              <div className="text-xs font-bold font-mono-code text-[var(--text-primary)] mt-0.5">
                ({st.w1.toFixed(2)}, {st.w2.toFixed(2)}, {st.b.toFixed(2)})
              </div>
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 overflow-x-auto katex-compact">
            <MathFormula latex={st.lastFormula} />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <defs>
            <clipPath id="perc-clip">
              <rect x="40" y="35" width="520" height="290" />
            </clipPath>
            <marker id="perc-w" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#19946b" />
            </marker>
          </defs>

          {/* Half-plane shaded decision grid */}
          {(() => {
            const cols = 34
            const rows = 20
            const cw = 520 / cols
            const ch = 290 / rows
            const rects = []
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const x = -3.2 + ((c + 0.5) / cols) * 6.4
                const y = 2.8 - ((r + 0.5) / rows) * 5.6
                const score = st.w1 * x + st.w2 * y + st.b
                rects.push(
                  <rect
                    key={`${r}-${c}`}
                    x={40 + c * cw}
                    y={35 + r * ch}
                    width={cw + 0.6}
                    height={ch + 0.6}
                    fill={score >= 0 ? 'rgba(43,76,140,0.13)' : 'rgba(217,72,72,0.13)'}
                  />,
                )
              }
            }
            return rects
          })()}

          <rect x="40" y="35" width="520" height="290" fill="none" stroke="currentColor" strokeOpacity="0.3" />
          <line x1={toSvgX(0)} y1="35" x2={toSvgX(0)} y2="325" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" />
          <line x1="40" y1={toSvgY(0)} x2="560" y2={toSvgY(0)} stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" />

          {/* Decision hyperplane */}
          <line
            x1={lineCoords.x1}
            y1={lineCoords.y1}
            x2={lineCoords.x2}
            y2={lineCoords.y2}
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            clipPath="url(#perc-clip)"
          />

          {/* Normal Weight Vector w from origin */}
          {(() => {
            const norm = Math.hypot(st.w1, st.w2) || 1
            const wx = (st.w1 / norm) * 1.1
            const wy = (st.w2 / norm) * 1.1
            return (
              <g>
                <line
                  x1={toSvgX(0)}
                  y1={toSvgY(0)}
                  x2={toSvgX(wx)}
                  y2={toSvgY(wy)}
                  stroke="#19946b"
                  strokeWidth="2.6"
                  markerEnd="url(#perc-w)"
                />
                <text x={toSvgX(wx) + 8} y={toSvgY(wy) - 4} fontSize="11.5" fontWeight="700" fill="#19946b">
                  法向量 w
                </text>
              </g>
            )
          })()}

          {/* Samples with misclassified alert circles (Figure 1 inspired) */}
          {samples.map((s, idx) => {
            const sx = toSvgX(s.x)
            const sy = toSvgY(s.y)
            const wrong = s.label * (st.w1 * s.x + st.w2 * s.y + st.b) <= 0
            const justUpdated = st.lastUpdatedIdx === idx
            return (
              <g key={idx}>
                {wrong && (
                  <circle
                    cx={sx}
                    cy={sy}
                    r={justUpdated ? 13 : 10}
                    fill={justUpdated ? 'rgba(217,119,6,0.2)' : 'none'}
                    stroke={justUpdated ? '#d97706' : '#d94848'}
                    strokeWidth={justUpdated ? 2.4 : 1.6}
                    strokeDasharray={justUpdated ? undefined : '3 2'}
                  />
                )}
                {s.label === -1 ? (
                  <circle cx={sx} cy={sy} r="5.5" fill="#d94848" stroke="#fff" strokeWidth="1.6" />
                ) : (
                  <polygon
                    points={`${sx},${sy - 6.5} ${sx - 6},${sy + 5} ${sx + 6},${sy + 5}`}
                    fill="#2b4c8c"
                    stroke="#fff"
                    strokeWidth="1.4"
                  />
                )}
              </g>
            )
          })}
        </svg>
      )}
    </SvgExportFrame>
  )
}
