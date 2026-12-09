import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type InfoMode = 'discrete' | 'gaussian'

const CLASSES = ['貓 (c₁)', '狗 (c₂)', '鳥 (c₃)', '魚 (c₄)']

function normalize(vals: number[]) {
  const sum = vals.reduce((a, b) => a + b, 0) || 1
  return vals.map((v) => Math.max(0.005, v / sum))
}

function gaussianPdf(x: number, mu: number, sigma: number) {
  const z = (x - mu) / sigma
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI))
}

export function InfoTheoryLab() {
  const [mode, setMode] = useState<InfoMode>('discrete')

  // Discrete raw weights -> normalized to P and Q
  const [rawP, setRawP] = useState([0.7, 0.15, 0.1, 0.05])
  const [rawQ, setRawQ] = useState([0.4, 0.3, 0.2, 0.1])

  // Continuous Gaussian parameters
  const [muP, setMuP] = useState(-0.8)
  const [sigP, setSigP] = useState(0.9)
  const [muQ, setMuQ] = useState(0.9)
  const [sigQ, setSigQ] = useState(1.2)

  const discreteStats = useMemo(() => {
    const P = normalize(rawP)
    const Q = normalize(rawQ)
    const H_P = -P.reduce((s, p) => s + p * Math.log2(p), 0)
    const CE = -P.reduce((s, p, i) => s + p * Math.log2(Q[i]), 0)
    const KL_PQ = P.reduce((s, p, i) => s + p * Math.log2(p / Q[i]), 0)
    const KL_QP = Q.reduce((s, q, i) => s + q * Math.log2(q / P[i]), 0)
    return { P, Q, H_P, CE, KL_PQ, KL_QP }
  }, [rawP, rawQ])

  const gaussStats = useMemo(() => {
    // Analytical KL(P || Q) in nats and bits
    const klNats =
      Math.log(sigQ / sigP) +
      (sigP * sigP + (muP - muQ) * (muP - muQ)) / (2 * sigQ * sigQ) -
      0.5
    const klRevNats =
      Math.log(sigP / sigQ) +
      (sigQ * sigQ + (muQ - muP) * (muQ - muP)) / (2 * sigP * sigP) -
      0.5
    const hPNats = 0.5 * Math.log(2 * Math.PI * Math.E * sigP * sigP)

    // Sample curves for SVG x in [-5, 5]
    const xs: number[] = []
    for (let i = 0; i <= 120; i++) xs.push(-5 + (10 * i) / 120)
    const ptsP = xs.map((x) => ({ x, y: gaussianPdf(x, muP, sigP) }))
    const ptsQ = xs.map((x) => ({ x, y: gaussianPdf(x, muQ, sigQ) }))
    const ptsMin = xs.map((x, idx) => ({ x, y: Math.min(ptsP[idx].y, ptsQ[idx].y) }))
    const maxY = Math.max(0.65, ...ptsP.map((p) => p.y), ...ptsQ.map((p) => p.y))
    return { klNats, klRevNats, hPNats, ptsP, ptsQ, ptsMin, maxY }
  }, [muP, sigP, muQ, sigQ])

  const handleReset = () => {
    if (mode === 'discrete') {
      setRawP([0.7, 0.15, 0.1, 0.05])
      setRawQ([0.4, 0.3, 0.2, 0.1])
    } else {
      setMuP(-0.8)
      setSigP(0.9)
      setMuQ(0.9)
      setSigQ(1.2)
    }
  }

  return (
    <SvgExportFrame
      title={
        mode === 'discrete'
          ? '資訊熵、交叉熵與 KL 散度（離散類別分佈）'
          : '雙高斯分佈重疊與 KL 散度不對稱性'
      }
      subtitle={
        mode === 'discrete'
          ? '拖曳真實分佈 P 與模型預測 Q 的機率滑桿，感受分類損失函數（Cross-Entropy）的變化'
          : '調整兩個常態分佈的均值 μ 與標準差 σ，比較 D_KL(P‖Q) 與 D_KL(Q‖P) 的不對稱差異'
      }
      filename={mode === 'discrete' ? '0.2-info-theory-discrete.svg' : '0.2-info-theory-gaussian.svg'}
      onReset={handleReset}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('discrete')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
              mode === 'discrete' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            離散分類（交叉熵）
          </button>
          <button
            type="button"
            onClick={() => setMode('gaussian')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
              mode === 'gaussian' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            連續高斯分佈
          </button>
        </div>
      }
      footer={
        mode === 'discrete' ? (
          <div className="space-y-3">
            {/* Presets */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-secondary)] font-medium">快速情境：</span>
              {[
                { label: '預測完美對齊 (P = Q)', p: [0.7, 0.15, 0.1, 0.05], q: [0.7, 0.15, 0.1, 0.05] },
                { label: 'One-Hot 標籤 vs 保守預測', p: [0.97, 0.01, 0.01, 0.01], q: [0.25, 0.25, 0.25, 0.25] },
                { label: '最大熵均勻分佈', p: [0.25, 0.25, 0.25, 0.25], q: [0.6, 0.2, 0.1, 0.1] },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRawP(preset.p)
                    setRawQ(preset.q)
                  }}
                  className="px-2 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-indigo-400 text-[var(--text-primary)] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Sliders for P and Q */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-indigo-500/25 bg-indigo-500/5 p-2.5 space-y-1.5">
                <div className="font-bold text-indigo-600 dark:text-indigo-400">真實分佈 P(x)（自動正規化）</div>
                {CLASSES.map((lbl, idx) => (
                  <label key={`p-${idx}`} className="flex items-center gap-2">
                    <span className="w-16 shrink-0 text-[var(--text-secondary)]">{lbl}</span>
                    <input
                      type="range"
                      min={0.01}
                      max={1}
                      step={0.01}
                      value={rawP[idx]}
                      onChange={(e) => {
                        const next = [...rawP]
                        next[idx] = Number(e.target.value)
                        setRawP(next)
                      }}
                      className="flex-1"
                    />
                    <span className="w-11 text-right font-mono-code font-semibold">
                      {(discreteStats.P[idx] * 100).toFixed(0)}%
                    </span>
                  </label>
                ))}
              </div>
              <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 p-2.5 space-y-1.5">
                <div className="font-bold text-rose-600 dark:text-rose-400">模型預測 Q(x)（自動正規化）</div>
                {CLASSES.map((lbl, idx) => (
                  <label key={`q-${idx}`} className="flex items-center gap-2">
                    <span className="w-16 shrink-0 text-[var(--text-secondary)]">{lbl}</span>
                    <input
                      type="range"
                      min={0.01}
                      max={1}
                      step={0.01}
                      value={rawQ[idx]}
                      onChange={(e) => {
                        const next = [...rawQ]
                        next[idx] = Number(e.target.value)
                        setRawQ(next)
                      }}
                      className="flex-1"
                    />
                    <span className="w-11 text-right font-mono-code font-semibold">
                      {(discreteStats.Q[idx] * 100).toFixed(0)}%
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">資訊熵 H(P)</div>
                <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                  {discreteStats.H_P.toFixed(3)} bits
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">交叉熵 H(P, Q)</div>
                <div className="text-sm font-bold font-mono-code text-rose-600 dark:text-rose-400">
                  {discreteStats.CE.toFixed(3)} bits
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">KL 散度 D(P‖Q)</div>
                <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                  {discreteStats.KL_PQ.toFixed(3)} bits
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">反向 D(Q‖P)</div>
                <div className="text-sm font-bold font-mono-code text-violet-600 dark:text-violet-400">
                  {discreteStats.KL_QP.toFixed(3)} bits
                </div>
              </div>
            </div>
            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
              <MathFormula
                latex={String.raw`H(P,Q) = H(P) + D_{\text{KL}}(P\|Q) \;\Longrightarrow\; ${discreteStats.CE.toFixed(3)} = ${discreteStats.H_P.toFixed(3)} + ${discreteStats.KL_PQ.toFixed(3)}`}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-indigo-600 dark:text-indigo-400">μ_P</span>
                  <strong>{muP.toFixed(2)}</strong>
                </div>
                <input type="range" min={-3} max={3} step={0.1} value={muP} onChange={(e) => setMuP(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-indigo-600 dark:text-indigo-400">σ_P</span>
                  <strong>{sigP.toFixed(2)}</strong>
                </div>
                <input type="range" min={0.4} max={2.2} step={0.05} value={sigP} onChange={(e) => setSigP(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-rose-600 dark:text-rose-400">μ_Q</span>
                  <strong>{muQ.toFixed(2)}</strong>
                </div>
                <input type="range" min={-3} max={3} step={0.1} value={muQ} onChange={(e) => setMuQ(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-rose-600 dark:text-rose-400">σ_Q</span>
                  <strong>{sigQ.toFixed(2)}</strong>
                </div>
                <input type="range" min={0.4} max={2.2} step={0.05} value={sigQ} onChange={(e) => setSigQ(Number(e.target.value))} className="w-full" />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">微分熵 h(P)</div>
                <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                  {gaussStats.hPNats.toFixed(3)} nats
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">D_KL(P ‖ Q)</div>
                <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                  {gaussStats.klNats.toFixed(3)} nats
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">D_KL(Q ‖ P)（不對稱）</div>
                <div className="text-sm font-bold font-mono-code text-violet-600 dark:text-violet-400">
                  {gaussStats.klRevNats.toFixed(3)} nats
                </div>
              </div>
            </div>
          </div>
        )
      }
    >
      {(svgRef) =>
        mode === 'discrete' ? (
          <svg ref={svgRef} viewBox="0 0 600 320" className="w-full h-auto select-none">
            {/* Y axis grid */}
            {[0, 0.25, 0.5, 0.75, 1.0].map((tick) => {
              const y = 270 - tick * 220
              return (
                <g key={tick}>
                  <line x1="56" y1={y} x2="572" y2={y} stroke="currentColor" strokeOpacity={tick === 0 ? 0.45 : 0.12} strokeWidth="1" />
                  <text x="48" y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-secondary)" className="mono">
                    {(tick * 100).toFixed(0)}%
                  </text>
                </g>
              )
            })}

            {/* Legend */}
            <g transform="translate(380, 18)">
              <rect x="0" y="0" width="12" height="12" rx="2" fill="#3b5bdb" />
              <text x="17" y="10" fontSize="11" fill="var(--text-primary)" fontWeight="600">真實 P(x)</text>
              <rect x="92" y="0" width="12" height="12" rx="2" fill="#d94848" />
              <text x="109" y="10" fontSize="11" fill="var(--text-primary)" fontWeight="600">預測 Q(x)</text>
            </g>

            {/* Grouped Bars */}
            {CLASSES.map((label, idx) => {
              const groupX = 86 + idx * 124
              const pVal = discreteStats.P[idx]
              const qVal = discreteStats.Q[idx]
              const pH = pVal * 220
              const qH = qVal * 220
              return (
                <g key={label}>
                  <rect x={groupX} y={270 - pH} width="34" height={pH} rx="4" fill="#3b5bdb" fillOpacity="0.88" />
                  <text x={groupX + 17} y={264 - pH} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3b5bdb" className="mono">
                    {pVal.toFixed(2)}
                  </text>

                  <rect x={groupX + 40} y={270 - qH} width="34" height={qH} rx="4" fill="#d94848" fillOpacity="0.86" />
                  <text x={groupX + 57} y={264 - qH} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#d94848" className="mono">
                    {qVal.toFixed(2)}
                  </text>

                  <text x={groupX + 37} y="294" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text-primary)">
                    {label}
                  </text>
                </g>
              )
            })}
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 600 320" className="w-full h-auto select-none">
            {(() => {
              const toX = (x: number) => 48 + ((x + 5) / 10) * 524
              const toY = (y: number) => 274 - (y / gaussStats.maxY) * 228
              const buildArea = (pts: Array<{ x: number; y: number }>) =>
                `M ${toX(pts[0].x)} 274 ` +
                pts.map((p) => `L ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`).join(' ') +
                ` L ${toX(pts[pts.length - 1].x)} 274 Z`
              const buildLine = (pts: Array<{ x: number; y: number }>) =>
                pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`).join(' ')

              return (
                <>
                  {/* Axis */}
                  <line x1="48" y1="274" x2="572" y2="274" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
                  {[-4, -2, 0, 2, 4].map((x) => (
                    <g key={x}>
                      <line x1={toX(x)} y1="36" x2={toX(x)} y2="274" stroke="currentColor" strokeOpacity={x === 0 ? 0.28 : 0.1} />
                      <text x={toX(x)} y="294" textAnchor="middle" fontSize="11" fill="var(--text-secondary)" className="mono">
                        {x}
                      </text>
                    </g>
                  ))}

                  {/* Areas */}
                  <path d={buildArea(gaussStats.ptsP)} fill="rgba(59,91,219,0.2)" />
                  <path d={buildArea(gaussStats.ptsQ)} fill="rgba(217,72,72,0.18)" />
                  <path d={buildArea(gaussStats.ptsMin)} fill="rgba(25,148,107,0.22)" />

                  {/* Curves */}
                  <path d={buildLine(gaussStats.ptsP)} fill="none" stroke="#3b5bdb" strokeWidth="2.6" />
                  <path d={buildLine(gaussStats.ptsQ)} fill="none" stroke="#d94848" strokeWidth="2.6" />

                  {/* Mean markers */}
                  <line x1={toX(muP)} y1="42" x2={toX(muP)} y2="274" stroke="#3b5bdb" strokeDasharray="4 3" strokeOpacity="0.7" />
                  <line x1={toX(muQ)} y1="42" x2={toX(muQ)} y2="274" stroke="#d94848" strokeDasharray="4 3" strokeOpacity="0.7" />
                  <text x={toX(muP)} y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#3b5bdb">
                    P(x): μ={muP.toFixed(1)}
                  </text>
                  <text x={toX(muQ)} y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#d94848">
                    Q(x): μ={muQ.toFixed(1)}
                  </text>
                </>
              )
            })()}
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
