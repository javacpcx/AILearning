import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

// Standard normal PDF and Abramowitz-Stegun CDF approximation
function normPdf(x: number, mu: number, sigma: number) {
  const z = (x - mu) / sigma
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI))
}

function normCdf(x: number, mu: number, sigma: number) {
  const z = (x - mu) / (sigma * Math.SQRT2)
  const sign = z < 0 ? -1 : 1
  const a = Math.abs(z)
  const t = 1 / (1 + 0.3275911 * a)
  const erf =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-a * a)
  return 0.5 * (1 + sign * erf)
}

export function XaiEvalLab() {
  const [tab, setTab] = useState<'shap' | 'roc'>('shap')

  // SHAP Credit Approval interactive features
  const [creditScore, setCreditScore] = useState(745) // 400..850
  const [income, setIncome] = useState(150) // 40..300 萬
  const [debtRatio, setDebtRatio] = useState(44) // 5..75 %
  const [lateCount, setLateCount] = useState(1) // 0..4 次

  // ROC-AUC interactive sliders
  const [threshold, setThreshold] = useState(0.5)
  const [dPrime, setDPrime] = useState(1.8) // separation power 0.2..3.2

  const shapSim = useMemo(() => {
    const base = 50.0
    const phiCredit = ((creditScore - 650) / 200) * 24
    const phiIncome = ((income - 110) / 140) * 16
    const phiDebt = -((debtRatio - 35) / 40) * 22
    const phiLate = -(lateCount - 0.5) * 10

    const items = [
      { id: 'credit', name: '信用評分', valText: `${creditScore} 分`, phi: phiCredit },
      { id: 'income', name: '年收入', valText: `${income} 萬`, phi: phiIncome },
      { id: 'debt', name: '負債比率', valText: `${debtRatio}%`, phi: phiDebt },
      { id: 'late', name: '逾期紀錄', valText: `${lateCount} 次`, phi: phiLate },
    ]

    let cursor = base
    const bars = items.map((it) => {
      const start = cursor
      const end = start + it.phi
      cursor = end
      return { ...it, start, end }
    })

    const rawPred = cursor
    const finalPred = Math.max(2, Math.min(98, rawPred))
    return { base, bars, rawPred, finalPred }
  }, [creditScore, income, debtRatio, lateCount])

  const rocSim = useMemo(() => {
    // Score in [0, 1]; Negative ~ N(mu0, s), Positive ~ N(mu1, s)
    const sigma = 0.16
    const halfGap = (dPrime * sigma) / 2
    const mu0 = Math.max(0.18, 0.5 - halfGap)
    const mu1 = Math.min(0.82, 0.5 + halfGap)

    // ROC points across threshold sweep from 1.05 down to -0.05
    const rocPts: Array<{ fpr: number; tpr: number }> = []
    for (let i = 0; i <= 80; i++) {
      const t = 1.08 - (1.16 * i) / 80
      const fpr = 1 - normCdf(t, mu0, sigma)
      const tpr = 1 - normCdf(t, mu1, sigma)
      rocPts.push({ fpr, tpr })
    }

    // Trapezoidal AUC
    let auc = 0
    for (let i = 1; i < rocPts.length; i++) {
      const dx = rocPts[i].fpr - rocPts[i - 1].fpr
      const avgY = (rocPts[i].tpr + rocPts[i - 1].tpr) / 2
      auc += dx * avgY
    }

    const curFpr = 1 - normCdf(threshold, mu0, sigma)
    const curTpr = 1 - normCdf(threshold, mu1, sigma)
    // Balanced prior P(pos)=P(neg)=0.5
    const precision = curTpr / Math.max(1e-6, curTpr + curFpr)
    const recall = curTpr
    const f1 = (2 * precision * recall) / Math.max(1e-6, precision + recall)

    // Density curves for left panel
    const xs = Array.from({ length: 81 }, (_, i) => i / 80)
    const negCurve = xs.map((x) => ({ x, y: normPdf(x, mu0, sigma) }))
    const posCurve = xs.map((x) => ({ x, y: normPdf(x, mu1, sigma) }))

    return { mu0, mu1, sigma, rocPts, auc, curFpr, curTpr, precision, recall, f1, negCurve, posCurve }
  }, [threshold, dPrime])

  // SHAP Waterfall coords
  const WF = { x: 132, w: 468 }
  const toWfX = (pct: number) => WF.x + (Math.max(0, Math.min(100, pct)) / 100) * WF.w

  // ROC left & right plot coords
  const DIST = { x: 40, y: 48, w: 266, h: 196 }
  const ROC = { x: 368, y: 48, w: 230, h: 196 }

  return (
    <SvgExportFrame
      title={
        tab === 'shap'
          ? 'SHAP（Shapley Additive Explanations）特徵歸因瀑布圖模擬器'
          : '分類評估 ROC 曲線、AUC 面積與決策閾值 τ 權衡模擬器'
      }
      subtitle={
        tab === 'shap'
          ? '調整房貸申請人的 4 項特徵，即時拆解每個特徵對核貸機率 f(x) 的正負貢獻量 φᵢ（總和嚴格滿足可加性）'
          : '拖動決策閾值 τ 觀察真陽性率 (TPR) 與偽陽性率 (FPR) 消長；調高模型區分力 d′ 觀察 ROC 曲線逼近左上角'
      }
      filename={tab === 'shap' ? '9.6-shap-waterfall.svg' : '9.6-roc-auc.svg'}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('shap')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'shap' ? 'bg-rose-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            SHAP 特徵歸因
          </button>
          <button
            type="button"
            onClick={() => setTab('roc')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'roc' ? 'bg-rose-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            ROC-AUC 評估
          </button>
        </div>
      }
      onReset={() => {
        setCreditScore(745)
        setIncome(150)
        setDebtRatio(44)
        setLateCount(1)
        setThreshold(0.5)
        setDPrime(1.8)
      }}
      footer={
        tab === 'shap' ? (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>信用評分</span>
                  <strong>{creditScore}</strong>
                </div>
                <input type="range" min={450} max={850} step={5} value={creditScore} onChange={(e) => setCreditScore(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>年收入(萬)</span>
                  <strong>{income}</strong>
                </div>
                <input type="range" min={40} max={280} step={5} value={income} onChange={(e) => setIncome(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>負債比(%)</span>
                  <strong>{debtRatio}%</strong>
                </div>
                <input type="range" min={5} max={75} step={1} value={debtRatio} onChange={(e) => setDebtRatio(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>逾期次數</span>
                  <strong>{lateCount} 次</strong>
                </div>
                <input type="range" min={0} max={4} step={1} value={lateCount} onChange={(e) => setLateCount(Number(e.target.value))} className="w-full" />
              </label>
            </div>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`f(x) = \phi_0 + \sum_{i=1}^4 \phi_i = 50.0\% ${shapSim.bars
                  .map((b) => `${b.phi >= 0 ? '+' : ''}${b.phi.toFixed(1)}\\%`)
                  .join(' ')} = \mathbf{${shapSim.finalPred.toFixed(1)}\%}`}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>分類決策閾值 τ（Threshold）</span>
                  <strong className="text-rose-600">τ = {threshold.toFixed(2)}</strong>
                </div>
                <input type="range" min={0.05} max={0.95} step={0.01} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>模型特徵區分力 d′（越大分得越開）</span>
                  <strong className="text-indigo-600">d′ = {dPrime.toFixed(1)}</strong>
                </div>
                <input type="range" min={0.2} max={3.2} step={0.1} value={dPrime} onChange={(e) => setDPrime(Number(e.target.value))} className="w-full" />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono-code">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-1.5">
                <div className="text-[10px] text-[var(--text-secondary)]">AUC 面積</div>
                <div className="font-bold text-indigo-600">{rocSim.auc.toFixed(3)}</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-1.5">
                <div className="text-[10px] text-[var(--text-secondary)]">Recall (TPR)</div>
                <div className="font-bold text-emerald-600">{(rocSim.recall * 100).toFixed(1)}%</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-1.5">
                <div className="text-[10px] text-[var(--text-secondary)]">Precision</div>
                <div className="font-bold text-sky-600">{(rocSim.precision * 100).toFixed(1)}%</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-1.5">
                <div className="text-[10px] text-[var(--text-secondary)]">F1-Score</div>
                <div className="font-bold text-rose-600">{(rocSim.f1 * 100).toFixed(1)}%</div>
              </div>
            </div>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'shap' ? (
          <svg ref={svgRef} viewBox="0 0 640 325" className="w-full h-auto select-none">
            <text x="320" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
              SHAP 瀑布圖（房貸核准機率歸因拆解：綠色推高核准、紅色拉低核准）
            </text>

            {/* Grid 0%..100% */}
            <rect x="20" y="38" width="600" height="242" rx="12" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            {[0, 25, 50, 75, 100].map((pct) => (
              <g key={pct}>
                <line
                  x1={toWfX(pct)}
                  y1="44"
                  x2={toWfX(pct)}
                  y2="270"
                  stroke={pct === 50 ? '#94a3b8' : 'var(--border-subtle)'}
                  strokeWidth={pct === 50 ? 1.5 : 1}
                  strokeDasharray="3 3"
                />
                <text x={toWfX(pct)} y="294" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                  {pct}%
                </text>
              </g>
            ))}

            {/* Base Value Row */}
            <text x="122" y="66" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
              基準期望 E[f(x)]
            </text>
            <circle cx={toWfX(shapSim.base)} cy="62" r="5" fill="#64748b" />
            <text x={toWfX(shapSim.base) + 10} y="66" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="var(--text-secondary)">
              φ₀ = 50.0%
            </text>

            {/* Feature Bars */}
            {shapSim.bars.map((b, i) => {
              const y = 86 + i * 38
              const x1 = toWfX(b.start)
              const x2 = toWfX(b.end)
              const left = Math.min(x1, x2)
              const width = Math.max(4, Math.abs(x2 - x1))
              const isPos = b.phi >= 0
              const color = isPos ? '#10b981' : '#e11d48'

              return (
                <g key={b.id}>
                  {/* Vertical dashed connector from previous end */}
                  <line x1={x1} y1={y - 14} x2={x1} y2={y + 24} stroke="#94a3b8" strokeDasharray="2 2" />

                  <text x="122" y={y + 11} textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">
                    {b.name}
                  </text>
                  <text x="122" y={y + 23} textAnchor="end" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                    ({b.valText})
                  </text>

                  <rect x={left} y={y + 2} width={width} height="22" rx="5" fill={color} fillOpacity="0.88" />
                  <text
                    x={isPos ? left + width + 6 : left - 6}
                    y={y + 17}
                    textAnchor={isPos ? 'start' : 'end'}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="800"
                    fill={color}
                  >
                    {isPos ? '+' : ''}
                    {b.phi.toFixed(1)}%
                  </text>
                </g>
              )
            })}

            {/* Final Prediction Row */}
            <line x1={toWfX(shapSim.rawPred)} y1="224" x2={toWfX(shapSim.rawPred)} y2="254" stroke="#6366f1" strokeWidth="1.6" strokeDasharray="2 2" />
            <text x="122" y="256" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#4f46e5">
              最終預測 f(x)
            </text>
            <rect
              x={WF.x}
              y="242"
              width={toWfX(shapSim.finalPred) - WF.x}
              height="20"
              rx="6"
              fill={shapSim.finalPred >= 50 ? '#4f46e5' : '#e11d48'}
            />
            <text
              x={Math.min(596, toWfX(shapSim.finalPred) + 8)}
              y="256"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="800"
              fill={shapSim.finalPred >= 50 ? '#4f46e5' : '#e11d48'}
            >
              {shapSim.finalPred.toFixed(1)}% ({shapSim.finalPred >= 50 ? '建議核准 ✓' : '高風險拒貸 ✕'})
            </text>

            <text x="320" y="316" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              金融風控／醫療 AI 必備法規合規工具：精準交代「為什麼拒絕或通過」而非黑箱輸出
            </text>
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 325" className="w-full h-auto select-none">
            {/* LEFT: Class Score Distributions + Threshold */}
            <text x={DIST.x + DIST.w / 2} y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              正負類別分數分佈與閾值 τ = {threshold.toFixed(2)}
            </text>
            <rect x={DIST.x} y={DIST.y} width={DIST.w} height={DIST.h} rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />

            {/* Shaded FP area (Neg > tau) and TP area (Pos > tau) */}
            <path
              d={
                `M ${DIST.x + threshold * DIST.w} ${DIST.y + DIST.h} ` +
                rocSim.negCurve
                  .filter((p) => p.x >= threshold)
                  .map((p) => `L ${DIST.x + p.x * DIST.w} ${DIST.y + DIST.h - (p.y / 2.8) * (DIST.h - 20)}`)
                  .join(' ') +
                ` L ${DIST.x + DIST.w} ${DIST.y + DIST.h} Z`
              }
              fill="#e11d48"
              fillOpacity="0.24"
            />
            <path
              d={
                `M ${DIST.x + threshold * DIST.w} ${DIST.y + DIST.h} ` +
                rocSim.posCurve
                  .filter((p) => p.x >= threshold)
                  .map((p) => `L ${DIST.x + p.x * DIST.w} ${DIST.y + DIST.h - (p.y / 2.8) * (DIST.h - 20)}`)
                  .join(' ') +
                ` L ${DIST.x + DIST.w} ${DIST.y + DIST.h} Z`
              }
              fill="#10b981"
              fillOpacity="0.24"
            />

            {/* Density Curves */}
            <path
              d={rocSim.negCurve
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${DIST.x + p.x * DIST.w} ${DIST.y + DIST.h - (p.y / 2.8) * (DIST.h - 20)}`)
                .join(' ')}
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.4"
            />
            <path
              d={rocSim.posCurve
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${DIST.x + p.x * DIST.w} ${DIST.y + DIST.h - (p.y / 2.8) * (DIST.h - 20)}`)
                .join(' ')}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.4"
            />

            {/* Vertical Threshold line */}
            <line
              x1={DIST.x + threshold * DIST.w}
              y1={DIST.y}
              x2={DIST.x + threshold * DIST.w}
              y2={DIST.y + DIST.h}
              stroke="#4f46e5"
              strokeWidth="2.2"
              strokeDasharray="4 3"
            />
            <text x={DIST.x + threshold * DIST.w} y={DIST.y + 14} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f46e5">
              τ={threshold.toFixed(2)}
            </text>

            <text x={DIST.x + 12} y={DIST.y + 28} fontSize="9" fontWeight="700" fill="#e11d48">
              負類 (正常/無病)
            </text>
            <text x={DIST.x + DIST.w - 12} y={DIST.y + 28} textAnchor="end" fontSize="9" fontWeight="700" fill="#059669">
              正類 (詐欺/陽性)
            </text>
            <text x={DIST.x + DIST.w / 2} y="274" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              右側紅影 = FP 誤報 ({(rocSim.curFpr * 100).toFixed(0)}%)｜綠影 = TP 抓中 ({(rocSim.curTpr * 100).toFixed(0)}%)
            </text>

            {/* RIGHT: Smooth ROC Curve & AUC Area */}
            <text x={ROC.x + ROC.w / 2} y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              ROC 曲線（AUC = {rocSim.auc.toFixed(3)}）
            </text>
            <rect x={ROC.x} y={ROC.y} width={ROC.w} height={ROC.h} rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />

            {/* Diagonal random baseline */}
            <line
              x1={ROC.x}
              y1={ROC.y + ROC.h}
              x2={ROC.x + ROC.w}
              y2={ROC.y}
              stroke="#94a3b8"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {/* AUC Shaded Area */}
            <path
              d={
                `M ${ROC.x} ${ROC.y + ROC.h} ` +
                rocSim.rocPts.map((p) => `L ${ROC.x + p.fpr * ROC.w} ${ROC.y + (1 - p.tpr) * ROC.h}`).join(' ') +
                ` L ${ROC.x + ROC.w} ${ROC.y + ROC.h} Z`
              }
              fill="#6366f1"
              fillOpacity="0.16"
            />

            {/* ROC Curve */}
            <path
              d={rocSim.rocPts
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${ROC.x + p.fpr * ROC.w} ${ROC.y + (1 - p.tpr) * ROC.h}`)
                .join(' ')}
              fill="none"
              stroke="#4f46e5"
              strokeWidth="3"
            />

            {/* Operating point dot */}
            <circle
              cx={ROC.x + rocSim.curFpr * ROC.w}
              cy={ROC.y + (1 - rocSim.curTpr) * ROC.h}
              r="6.5"
              fill="#e11d48"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={Math.min(ROC.x + ROC.w - 46, ROC.x + rocSim.curFpr * ROC.w + 10)}
              y={Math.max(ROC.y + 18, ROC.y + (1 - rocSim.curTpr) * ROC.h + 16)}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="800"
              fill="#e11d48"
            >
              ({rocSim.curFpr.toFixed(2)}, {rocSim.curTpr.toFixed(2)})
            </text>

            {/* Axis Labels */}
            <text x={ROC.x + ROC.w / 2} y={ROC.y + ROC.h + 24} textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              偽陽性率 FPR（1 − Specificity）
            </text>
            <text
              x={ROC.x - 16}
              y={ROC.y + ROC.h / 2}
              textAnchor="middle"
              fontSize="9.5"
              fill="var(--text-secondary)"
              transform={`rotate(-90 ${ROC.x - 16} ${ROC.y + ROC.h / 2})`}
            >
              真陽性率 TPR (Recall)
            </text>
            <text x="320" y="314" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              AUC = 0.5 代表隨機猜測（虛線），AUC → 1.0 代表模型能完美分離正負樣本
            </text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
