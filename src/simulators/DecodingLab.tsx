import { Dices } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Candidate {
  token: string
  logit: number
  tag: string
}

const CANDIDATES: Candidate[] = [
  { token: '徹底改變', logit: 4.2, tag: '最保守高機率' },
  { token: '重新定義', logit: 3.7, tag: '高相關詞' },
  { token: '深度融合', logit: 3.1, tag: '合理延伸' },
  { token: '賦能人類', logit: 2.6, tag: '中等創意' },
  { token: '點燃全新', logit: 2.0, tag: '偏創意詞' },
  { token: '化身詩人', logit: 1.3, tag: '高創意長尾' },
  { token: '飛向火星', logit: 0.7, tag: '離題風險' },
  { token: '變成香蕉', logit: -0.2, tag: '荒謬長尾雜訊' },
]

export function DecodingLab() {
  const [temperature, setTemperature] = useState(0.8)
  const [topK, setTopK] = useState(6)
  const [topP, setTopP] = useState(0.9)
  const [sampledToken, setSampledToken] = useState<string | null>(null)
  const [sampleHistory, setSampleHistory] = useState<string[]>([])

  const dist = useMemo(() => {
    // Step 1: Temperature-scaled Softmax
    const maxLogit = Math.max(...CANDIDATES.map((c) => c.logit))
    const exps = CANDIDATES.map((c) => Math.exp((c.logit - maxLogit) / temperature))
    const sumExp = exps.reduce((a, b) => a + b, 0) || 1
    const rawProbs = exps.map((e) => e / sumExp)

    // Step 2: Apply Top-K and Top-P nucleus filtering (CANDIDATES already sorted descending)
    let cum = 0
    const keptFlags = rawProbs.map((p, idx) => {
      const passK = idx < topK
      const passP = idx === 0 || cum < topP
      cum += p
      return passK && passP
    })

    const keptSum = rawProbs.reduce((s, p, i) => (keptFlags[i] ? s + p : s), 0) || 1
    const finalProbs = rawProbs.map((p, i) => (keptFlags[i] ? p / keptSum : 0))

    // Shannon entropy of final distribution
    const entropy = -finalProbs.reduce((s, p) => (p > 1e-9 ? s + p * Math.log2(p) : s), 0)
    const keptCount = keptFlags.filter(Boolean).length

    return { rawProbs, keptFlags, finalProbs, entropy, keptCount }
  }, [temperature, topK, topP])

  const sampleNext = () => {
    const r = Math.random()
    let acc = 0
    let chosen = CANDIDATES[0].token
    for (let i = 0; i < CANDIDATES.length; i++) {
      acc += dist.finalProbs[i]
      if (r <= acc) {
        chosen = CANDIDATES[i].token
        break
      }
    }
    setSampledToken(chosen)
    setSampleHistory((prev) => [chosen, ...prev].slice(0, 6))
  }

  return (
    <SvgExportFrame
      title='自回歸解碼採樣模擬：Prompt = 「人工智慧的未來將會 ___」'
      subtitle="拖動 Temperature、Top-K、Top-P 即時重塑候選字機率長條圖（灰色為被截斷剔除的長尾詞）"
      filename={`7.6-decoding-T${temperature}-K${topK}-P${topP}.svg`}
      onReset={() => {
        setTemperature(0.8)
        setTopK(6)
        setTopP(0.9)
        setSampledToken(null)
        setSampleHistory([])
      }}
      headerActions={
        <button
          type="button"
          onClick={sampleNext}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 cursor-pointer shadow-xs"
        >
          <Dices className="w-3.5 h-3.5" />
          隨機採樣下一字！
        </button>
      }
      footer={
        <div className="space-y-3">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">常用推論配置：</span>
            {[
              { label: '嚴謹寫程式 (T=0.15, P=0.8)', t: 0.15, k: 3, p: 0.8 },
              { label: '均衡對話 (T=0.7, P=0.9)', t: 0.7, k: 6, p: 0.9 },
              { label: '天馬行空創意 (T=1.6, P=0.98)', t: 1.6, k: 8, p: 0.98 },
            ].map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setTemperature(pr.t)
                  setTopK(pr.k)
                  setTopP(pr.p)
                }}
                className="px-2 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-teal-500 cursor-pointer"
              >
                {pr.label}
              </button>
            ))}
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">溫度 Temperature (T)</span>
                <strong className="text-teal-600 dark:text-teal-400">T = {temperature.toFixed(2)}</strong>
              </div>
              <input type="range" min={0.1} max={2.0} step={0.05} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">Top-K 硬截斷</span>
                <strong className="text-indigo-600 dark:text-indigo-400">K = {topK}</strong>
              </div>
              <input type="range" min={1} max={8} step={1} value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">Top-P 核採樣門檻</span>
                <strong className="text-amber-600 dark:text-amber-400">P = {topP.toFixed(2)}</strong>
              </div>
              <input type="range" min={0.25} max={1.0} step={0.05} value={topP} onChange={(e) => setTopP(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">存活候選詞數</div>
              <div className="text-sm font-bold font-mono-code text-teal-600 dark:text-teal-400">
                {dist.keptCount} / {CANDIDATES.length} 詞
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">採樣熵（隨機度）</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {dist.entropy.toFixed(2)} bits
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">最近抽中字詞</div>
              <div className="text-sm font-bold text-amber-600 dark:text-amber-400">
                {sampledToken ? `「${sampledToken}」` : '按右上角抽樣'}
              </div>
            </div>
          </div>
          {sampleHistory.length > 0 && (
            <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5">
              抽樣紀錄：{sampleHistory.map((tok, i) => `「${tok}」${i < sampleHistory.length - 1 ? '、' : ''}`)}
            </div>
          )}
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 315" className="w-full h-auto select-none">
          <text x="116" y="20" fontSize="10.5" fontWeight="700" fill="var(--text-secondary)">
            候選 Token（原始 Logit）
          </text>
          <text x="410" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
            經 Temperature + Top-K/P 重新歸一化後機率
          </text>

          {CANDIDATES.map((cand, i) => {
            const y = 34 + i * 33
            const kept = dist.keptFlags[i]
            const finalP = dist.finalProbs[i]
            const rawP = dist.rawProbs[i]
            const isPicked = sampledToken === cand.token
            const barW = Math.max(2, finalP * 330)
            const rawW = Math.max(2, rawP * 330)

            return (
              <g key={cand.token}>
                <text
                  x="110"
                  y={y + 16}
                  textAnchor="end"
                  fontSize="11.5"
                  fontWeight={isPicked ? '700' : '600'}
                  fill={kept ? (isPicked ? '#d97706' : 'var(--text-primary)') : '#94a3b8'}
                >
                  {cand.token} ({cand.logit.toFixed(1)})
                </text>

                {/* Track */}
                <rect x="120" y={y + 2} width="330" height="20" rx="5" fill="var(--bg-surface-alt)" />

                {/* Faint raw pre-filter bar */}
                {!kept && (
                  <rect x="120" y={y + 2} width={rawW} height="20" rx="5" fill="#94a3b8" fillOpacity="0.28" />
                )}

                {/* Final re-normalized sampling probability bar */}
                {kept && (
                  <rect
                    x="120"
                    y={y + 2}
                    width={barW}
                    height="20"
                    rx="5"
                    fill={isPicked ? '#d97706' : '#0f766e'}
                    fillOpacity="0.86"
                  />
                )}

                {/* Percentage + Status Tag */}
                <text
                  x="460"
                  y={y + 16}
                  fontSize="10.5"
                  fontWeight="700"
                  fill={kept ? (isPicked ? '#d97706' : '#0f766e') : '#94a3b8'}
                  className="mono"
                >
                  {kept ? `${(finalP * 100).toFixed(1)}%` : '0.0% (截斷)'}
                </text>
                <text x="546" y={y + 16} fontSize="9.5" fill="var(--text-secondary)">
                  {isPicked ? '◀ 抽中！' : cand.tag}
                </text>
              </g>
            )
          })}

          {/* Cutoff dashed line separating kept vs pruned */}
          {dist.keptCount < CANDIDATES.length && (
            <g>
              <line
                x1="16"
                y1={32 + dist.keptCount * 33}
                x2="624"
                y2={32 + dist.keptCount * 33}
                stroke="#d94848"
                strokeWidth="1.6"
                strokeDasharray="6 3"
              />
              <rect x="518" y={21 + dist.keptCount * 33} width="104" height="17" rx="4" fill="#d94848" />
              <text x="570" y={33 + dist.keptCount * 33} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">
                Top-K / Top-P 截斷線
              </text>
            </g>
          )}
        </svg>
      )}
    </SvgExportFrame>
  )
}
