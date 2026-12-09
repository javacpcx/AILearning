import { Pause, Play, StepForward } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface ASample {
  x: number
  y: number
  label: 1 | -1
}

interface Stump {
  feat: 'x' | 'y'
  thresh: number
  polarity: 1 | -1
  error: number
  alpha: number
  weightsBefore: number[]
  misclassified: boolean[]
}

const DATA: ASample[] = [
  // Inner/Cross pattern that single linear stump cannot solve
  { x: 1.8, y: 8.1, label: -1 },
  { x: 3.1, y: 7.4, label: -1 },
  { x: 2.3, y: 5.5, label: -1 },
  { x: 1.5, y: 3.0, label: -1 },
  { x: 2.8, y: 2.1, label: -1 },
  { x: 7.8, y: 8.3, label: -1 },
  { x: 8.5, y: 6.2, label: -1 },
  { x: 7.5, y: 2.4, label: -1 },
  { x: 8.4, y: 3.8, label: -1 },
  // Central +1 band / cluster
  { x: 4.5, y: 6.8, label: 1 },
  { x: 5.6, y: 7.6, label: 1 },
  { x: 4.8, y: 5.2, label: 1 },
  { x: 5.9, y: 5.5, label: 1 },
  { x: 5.1, y: 3.6, label: 1 },
  { x: 4.2, y: 4.1, label: 1 },
  { x: 6.2, y: 4.0, label: 1 },
  { x: 5.3, y: 2.1, label: 1 },
  { x: 6.4, y: 6.6, label: 1 },
]

function evalStump(stump: { feat: 'x' | 'y'; thresh: number; polarity: 1 | -1 }, x: number, y: number): 1 | -1 {
  const v = stump.feat === 'x' ? x : y
  return v <= stump.thresh ? stump.polarity : (-stump.polarity as 1 | -1)
}

function trainAdaBoost(data: ASample[], maxRounds: number): Stump[] {
  const n = data.length
  let weights = new Array<number>(n).fill(1 / n)
  const rounds: Stump[] = []

  for (let t = 0; t < maxRounds; t++) {
    let bestErr = Infinity
    let bestFeat: 'x' | 'y' = 'x'
    let bestThresh = 5
    let bestPol: 1 | -1 = 1

    for (const feat of ['x', 'y'] as const) {
      const vals = [...new Set(data.map((d) => d[feat]))].sort((a, b) => a - b)
      for (let i = 0; i < vals.length - 1; i++) {
        const thresh = (vals[i] + vals[i + 1]) / 2
        for (const polarity of [1, -1] as const) {
          let err = 0
          for (let k = 0; k < n; k++) {
            const pred = evalStump({ feat, thresh, polarity }, data[k].x, data[k].y)
            if (pred !== data[k].label) err += weights[k]
          }
          if (err < bestErr) {
            bestErr = err
            bestFeat = feat
            bestThresh = thresh
            bestPol = polarity
          }
        }
      }
    }

    const eps = Math.max(0.015, Math.min(0.495, bestErr))
    const alpha = 0.5 * Math.log((1 - eps) / eps)
    const misclassified = data.map(
      (d) => evalStump({ feat: bestFeat, thresh: bestThresh, polarity: bestPol }, d.x, d.y) !== d.label,
    )

    rounds.push({
      feat: bestFeat,
      thresh: bestThresh,
      polarity: bestPol,
      error: eps,
      alpha,
      weightsBefore: [...weights],
      misclassified,
    })

    // Update & normalize weights
    let z = 0
    weights = weights.map((w, i) => {
      const next = w * Math.exp(misclassified[i] ? alpha : -alpha)
      z += next
      return next
    })
    weights = weights.map((w) => w / (z || 1))
  }
  return rounds
}

const W = 600
const H = 350
const PAD = { x: 42, y: 24, w: 516, h: 294 }
const toX = (x: number) => PAD.x + (x / 10) * PAD.w
const toY = (y: number) => PAD.y + PAD.h - (y / 10) * PAD.h

export function AdaBoostLab() {
  const MAX_ROUNDS = 10
  const allRounds = useMemo(() => trainAdaBoost(DATA, MAX_ROUNDS), [])
  const [round, setRound] = useState(1)
  const [playing, setPlaying] = useState(false)

  const isPlaying = playing && round < MAX_ROUNDS

  useEffect(() => {
    if (!isPlaying) return
    const t = window.setInterval(() => {
      setRound((r) => (r < MAX_ROUNDS ? r + 1 : r))
    }, 900)
    return () => window.clearInterval(t)
  }, [isPlaying])

  const activeStumps = allRounds.slice(0, round)
  const currentStump = allRounds[round - 1]

  const ensembleAcc = useMemo(() => {
    let ok = 0
    for (const d of DATA) {
      const score = activeStumps.reduce((s, st) => s + st.alpha * evalStump(st, d.x, d.y), 0)
      if ((score >= 0 ? 1 : -1) === d.label) ok++
    }
    return ok / DATA.length
  }, [activeStumps])

  const bgCells = useMemo(() => {
    const cols = 42
    const rows = 24
    const cw = PAD.w / cols
    const ch = PAD.h / rows
    const cells: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = ((c + 0.5) / cols) * 10
        const py = 10 - ((r + 0.5) / rows) * 10
        const score = activeStumps.reduce((s, st) => s + st.alpha * evalStump(st, px, py), 0)
        const alpha = Math.min(0.32, 0.08 + Math.abs(score) * 0.14)
        cells.push({
          x: PAD.x + c * cw,
          y: PAD.y + r * ch,
          w: cw + 0.7,
          h: ch + 0.7,
          fill: score >= 0 ? `rgba(43,76,140,${alpha.toFixed(3)})` : `rgba(217,72,72,${alpha.toFixed(3)})`,
        })
      }
    }
    return cells
  }, [activeStumps])

  return (
    <SvgExportFrame
      title={`AdaBoost 錯題權重放大模擬（第 ${round} / ${MAX_ROUNDS} 輪決策樹樁）`}
      subtitle="樣本圓點半徑直接反映當輪權重 wᵢ：被前一輪分錯的點會顯著變大，迫使新一刀（金色虛線）專攻難題"
      filename={`2.3-adaboost-round-${round}.svg`}
      onReset={() => {
        setPlaying(false)
        setRound(1)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (round >= MAX_ROUNDS) {
                setRound(1)
                setPlaying(true)
              } else {
                setPlaying((p) => !p)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? '暫停' : '逐輪播放'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setRound((r) => (r < MAX_ROUNDS ? r + 1 : 1))
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-emerald-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            下一輪
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">提升輪次 Round t（弱決策樹樁累加）</span>
              <strong className="text-emerald-600 dark:text-emerald-400">
                t = {round} / {MAX_ROUNDS}
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={MAX_ROUNDS}
              step={1}
              value={round}
              onChange={(e) => {
                setPlaying(false)
                setRound(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">當輪加權錯誤率 εₜ</div>
              <div className="text-sm font-bold font-mono-code text-rose-600 dark:text-rose-400">
                {(currentStump.error * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">當輪樹樁話語權 αₜ</div>
              <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                {currentStump.alpha.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">累積強分類器準確率</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {(ensembleAcc * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
            <MathFormula
              latex={String.raw`\alpha_{${round}} = \frac{1}{2}\ln\frac{1 - ${currentStump.error.toFixed(3)}}{${currentStump.error.toFixed(3)}} = ${currentStump.alpha.toFixed(3)} \quad\big(\text{本輪切線：}${currentStump.feat === 'x' ? 'x_1' : 'x_2'} = ${currentStump.thresh.toFixed(2)}\big)`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          {/* Ensemble Background */}
          {bgCells.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
          ))}
          <rect x={PAD.x} y={PAD.y} width={PAD.w} height={PAD.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />

          {/* Previous stump faint lines */}
          {activeStumps.slice(0, -1).map((st, idx) =>
            st.feat === 'x' ? (
              <line
                key={idx}
                x1={toX(st.thresh)}
                y1={PAD.y}
                x2={toX(st.thresh)}
                y2={PAD.y + PAD.h}
                stroke="#475569"
                strokeOpacity="0.35"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            ) : (
              <line
                key={idx}
                x1={PAD.x}
                y1={toY(st.thresh)}
                x2={PAD.x + PAD.w}
                y2={toY(st.thresh)}
                stroke="#475569"
                strokeOpacity="0.35"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            ),
          )}

          {/* Current Round Highlighted Stump Split Line */}
          {currentStump.feat === 'x' ? (
            <line
              x1={toX(currentStump.thresh)}
              y1={PAD.y}
              x2={toX(currentStump.thresh)}
              y2={PAD.y + PAD.h}
              stroke="#d97706"
              strokeWidth="2.8"
              strokeDasharray="6 3"
            />
          ) : (
            <line
              x1={PAD.x}
              y1={toY(currentStump.thresh)}
              x2={PAD.x + PAD.w}
              y2={toY(currentStump.thresh)}
              stroke="#d97706"
              strokeWidth="2.8"
              strokeDasharray="6 3"
            />
          )}

          {/* Samples scaled dynamically by real sample weight w_i */}
          {DATA.map((d, i) => {
            const w = currentStump.weightsBefore[i]
            // Average weight is 1/18 ≈ 0.055; map smoothly to radius 4..17px
            const r = Math.max(4, Math.min(17, 4 + Math.sqrt(w * DATA.length) * 5.2))
            const mis = currentStump.misclassified[i]
            const sx = toX(d.x)
            const sy = toY(d.y)
            return (
              <g key={i}>
                {mis && (
                  <circle
                    cx={sx}
                    cy={sy}
                    r={r + 4.5}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                )}
                <circle
                  cx={sx}
                  cy={sy}
                  r={r}
                  fill={d.label === -1 ? '#d94848' : '#2b4c8c'}
                  fillOpacity="0.88"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                />
                {r > 10 && (
                  <text x={sx} y={sy + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff" className="mono">
                    {(w * 100).toFixed(0)}%
                  </text>
                )}
              </g>
            )
          })}

          {/* Legend */}
          <g transform="translate(52, 32)">
            <rect width="222" height="44" rx="7" fill="var(--bg-surface)" fillOpacity="0.92" stroke="var(--border-subtle)" />
            <line x1="10" y1="15" x2="28" y2="15" stroke="#d97706" strokeWidth="2.5" strokeDasharray="4 2" />
            <text x="34" y="19" fontSize="10" fontWeight="600" fill="var(--text-primary)">
              本輪新決策樹樁 h_{round}（金圈 = 本輪誤分）
            </text>
            <circle cx="19" cy="33" r="6" fill="#2b4c8c" fillOpacity="0.85" />
            <text x="34" y="36" fontSize="10" fill="var(--text-secondary)">
              圓點大小正比於當前樣本權重 wᵢ
            </text>
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
