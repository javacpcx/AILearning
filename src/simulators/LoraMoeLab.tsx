import { useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type Tab = 'lora' | 'moe'

interface TokenRoute {
  id: string
  text: string
  domain: string
  scores: [number, number, number, number, number, number] // 6 experts
}

const EXPERTS = [
  { name: 'E₁ 程式碼', col: '#3b5bdb' },
  { name: 'E₂ 數學推導', col: '#7c3aed' },
  { name: 'E₃ 科學物理', col: '#0284c7' },
  { name: 'E₄ 文學修辭', col: '#d97706' },
  { name: 'E₅ 翻譯語法', col: '#19946b' },
  { name: 'E₆ 常識邏輯', col: '#d94848' },
]

const TOKEN_ROUTES: TokenRoute[] = [
  { id: 'code', text: 'def fib(n):', domain: 'Python 程式', scores: [0.58, 0.28, 0.04, 0.02, 0.03, 0.05] },
  { id: 'math', text: '∫ x² dx', domain: '微積分數學', scores: [0.12, 0.64, 0.16, 0.01, 0.02, 0.05] },
  { id: 'sci', text: '量子糾纏', domain: '量子物理', scores: [0.03, 0.24, 0.61, 0.03, 0.02, 0.07] },
  { id: 'lit', text: '床前明月光', domain: '古典詩詞', scores: [0.01, 0.02, 0.03, 0.66, 0.21, 0.07] },
]

export function LoraMoeLab() {
  const [tab, setTab] = useState<Tab>('lora')

  // LoRA parameters
  const [dim, setDim] = useState(4096)
  const [rank, setRank] = useState(8)

  // MoE parameters
  const [tokenIdx, setTokenIdx] = useState(0)
  const [topK, setTopK] = useState(2)

  const fullParams = dim * dim
  const loraParams = 2 * dim * rank
  const pct = (loraParams / fullParams) * 100
  const compressionX = Math.round(fullParams / loraParams)

  const curTok = TOKEN_ROUTES[tokenIdx]
  const rankedExperts = curTok.scores
    .map((score, i) => ({ i, score }))
    .sort((a, b) => b.score - a.score)
  const activeExpertIds = new Set(rankedExperts.slice(0, topK).map((e) => e.i))
  const activeSum = rankedExperts.slice(0, topK).reduce((s, e) => s + e.score, 0) || 1

  return (
    <SvgExportFrame
      title={
        tab === 'lora'
          ? 'LoRA 低秩微調矩陣分解（W\' = W₀ + B·A，省下 99%+ 訓練參數！）'
          : 'MoE 混合專家稀疏路由（Router 動態指派 Top-K 活躍專家）'
      }
      subtitle={
        tab === 'lora'
          ? '拖動低秩 Rank r 觀察微調外掛矩陣 B 與 A 的厚薄變化，以及參數量壓縮倍數'
          : '點選不同領域 Token，觀察 Router 僅喚醒最擅長的 Top-K 專家會診，其餘專家休眠省算力！'
      }
      filename={`7.8-${tab}.svg`}
      onReset={() => {
        setDim(4096)
        setRank(8)
        setTokenIdx(0)
        setTopK(2)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('lora')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              tab === 'lora' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            LoRA 低秩微調
          </button>
          <button
            type="button"
            onClick={() => setTab('moe')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              tab === 'moe' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            MoE 混合專家路由
          </button>
        </div>
      }
      footer={
        tab === 'lora' ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">LoRA 秩數 Rank (r)</span>
                  <strong className="text-emerald-600 dark:text-emerald-400">r = {rank}</strong>
                </div>
                <input type="range" min={1} max={64} step={1} value={rank} onChange={(e) => setRank(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">模型隱藏維度 d_model</span>
                  <strong className="text-indigo-600 dark:text-indigo-400">d = {dim}</strong>
                </div>
                <input type="range" min={1024} max={8192} step={1024} value={dim} onChange={(e) => setDim(Number(e.target.value))} className="w-full" />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">凍結原矩陣 W₀ 參數</div>
                <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                  {(fullParams / 1e6).toFixed(2)}M
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">可訓練 LoRA (B+A)</div>
                <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                  {(loraParams / 1e3).toFixed(1)}K ({pct.toFixed(2)}%)
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">訓練參數節省倍率</div>
                <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                  {compressionX}× 壓縮
                </div>
              </div>
            </div>
            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
              <MathFormula
                latex={String.raw`\frac{2 \cdot d \cdot r}{d^2} = \frac{2 \times ${dim} \times ${rank}}{${dim}^2} = \mathbf{${pct.toFixed(3)}\%}`}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[var(--text-secondary)] font-medium">切換輸入 Token：</span>
                {TOKEN_ROUTES.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTokenIdx(idx)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      tokenIdx === idx ? 'bg-teal-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {t.text} ({t.domain})
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 font-mono-code">
                <span className="text-[var(--text-secondary)]">Top-K 活躍數:</span>
                <input type="range" min={1} max={3} step={1} value={topK} onChange={(e) => setTopK(Number(e.target.value))} />
                <strong className="text-teal-600">{topK} / 6 專家</strong>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">單次推論啟動算力比例</div>
                <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                  {((topK / 6) * 100).toFixed(0)}%（節省 {(((6 - topK) / 6) * 100).toFixed(0)}% FFN FLOPs）
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">本 Token 獲選活躍專家</div>
                <div className="text-sm font-bold text-teal-600 dark:text-teal-400">
                  {rankedExperts
                    .slice(0, topK)
                    .map((e) => `${EXPERTS[e.i].name} (${((e.score / activeSum) * 100).toFixed(0)}%)`)
                    .join(' + ')}
                </div>
              </div>
            </div>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'lora' ? (
          <svg ref={svgRef} viewBox="0 0 640 290" className="w-full h-auto select-none">
            {/* Input x */}
            <rect x="26" y="122" width="66" height="44" rx="8" fill="var(--bg-surface)" stroke="#64748b" strokeWidth="1.8" />
            <text x="59" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">Input x</text>
            <text x="59" y="157" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">d={dim}</text>

            {/* Split paths */}
            <polyline points="92,144 134,144 134,88 176,88" fill="none" stroke="#3b5bdb" strokeWidth="2.2" />
            <polyline points="92,144 134,144 134,206 196,206" fill="none" stroke="#19946b" strokeWidth="2.2" />

            {/* Frozen Giant Pretrained Matrix W_0 */}
            <rect x="178" y="26" width="144" height="124" rx="10" fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeWidth="2.2" />
            <text x="250" y="76" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#3b5bdb">❄ 凍結 W₀</text>
            <text x="250" y="98" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)" className="mono">
              {dim} × {dim}
            </text>
            <text x="250" y="118" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              {(fullParams / 1e6).toFixed(1)}M 參數（鎖定不更新）
            </text>

            {/* Low-Rank Trainable Adapter A (r x d) & B (d x r) */}
            {(() => {
              const barThick = Math.max(18, Math.min(54, 14 + rank * 0.62))
              return (
                <>
                  <rect
                    x="198"
                    y={206 - barThick / 2}
                    width="112"
                    height={barThick}
                    rx="7"
                    fill="rgba(217,119,6,0.22)"
                    stroke="#d97706"
                    strokeWidth="2"
                  />
                  <text x="254" y="204" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b45309">🔥 A (高斯初始化)</text>
                  <text x="254" y="218" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)" className="mono">
                    {rank} × {dim}
                  </text>

                  <line x1="310" y1="206" x2="346" y2="206" stroke="#19946b" strokeWidth="2.2" />

                  <rect
                    x="348"
                    y={206 - 58}
                    width={barThick + 12}
                    height="116"
                    rx="7"
                    fill="rgba(25,148,107,0.22)"
                    stroke="#19946b"
                    strokeWidth="2"
                  />
                  <text x={348 + (barThick + 12) / 2} y="200" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#19946b">🔥 B</text>
                  <text x={348 + (barThick + 12) / 2} y="216" textAnchor="middle" fontSize="9" fill="var(--text-primary)" className="mono">
                    {dim}×{rank}
                  </text>

                  <polyline points={`${348 + barThick + 12},206 474,206 474,162`} fill="none" stroke="#19946b" strokeWidth="2.2" />
                </>
              )
            })()}

            {/* Merge to (+) and Output */}
            <polyline points="322,88 474,88 474,126" fill="none" stroke="#3b5bdb" strokeWidth="2.2" />
            <circle cx="474" cy="144" r="18" fill="#0f766e" />
            <text x="474" y="150" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">+</text>
            <line x1="492" y1="144" x2="534" y2="144" stroke="#0f766e" strokeWidth="2.8" />
            <rect x="536" y="120" width="84" height="48" rx="9" fill="rgba(15,118,110,0.14)" stroke="#0f766e" strokeWidth="2" />
            <text x="578" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">Output h</text>
            <text x="578" y="158" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">
              W₀x + BAx
            </text>
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 315" className="w-full h-auto select-none">
            {/* Input Token */}
            <rect x="20" y="132" width="110" height="52" rx="10" fill="rgba(15,118,110,0.14)" stroke="#0f766e" strokeWidth="2" />
            <text x="75" y="154" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f766e" className="mono">
              {curTok.text}
            </text>
            <text x="75" y="172" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">{curTok.domain}</text>

            {/* Arrow -> Router */}
            <line x1="130" y1="158" x2="176" y2="158" stroke="#0f766e" strokeWidth="2.4" />
            <rect x="178" y="114" width="96" height="88" rx="12" fill="var(--bg-surface)" stroke="#7c3aed" strokeWidth="2.2" />
            <text x="226" y="146" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#7c3aed">Router</text>
            <text x="226" y="164" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">門控分診台</text>
            <text x="226" y="184" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e" className="mono">
              Top-{topK} / 6
            </text>

            {/* 6 Expert FFN Boxes */}
            {EXPERTS.map((exp, idx) => {
              const y = 18 + idx * 48
              const isActive = activeExpertIds.has(idx)
              const rawScore = curTok.scores[idx]
              const normW = isActive ? rawScore / activeSum : 0
              return (
                <g key={exp.name}>
                  {/* Beam from Router to Expert */}
                  <path
                    d={`M 274 158 C 324 158, 326 ${y + 18}, 372 ${y + 18}`}
                    fill="none"
                    stroke={isActive ? exp.col : '#94a3b8'}
                    strokeOpacity={isActive ? 0.92 : 0.22}
                    strokeWidth={isActive ? 2 + normW * 5 : 1.1}
                    strokeDasharray={isActive ? undefined : '4 3'}
                  />
                  {/* Expert Box */}
                  <rect
                    x="374"
                    y={y}
                    width="136"
                    height="36"
                    rx="8"
                    fill={isActive ? `${exp.col}22` : 'var(--bg-surface-alt)'}
                    stroke={isActive ? exp.col : 'var(--border-subtle)'}
                    strokeWidth={isActive ? 2.2 : 1.1}
                    opacity={isActive ? 1 : 0.55}
                  />
                  <text x="386" y={y + 22} fontSize="10.5" fontWeight="700" fill={isActive ? exp.col : '#64748b'}>
                    {exp.name}
                  </text>
                  <text x="500" y={y + 22} textAnchor="end" fontSize="9.5" fontWeight="700" fill={isActive ? exp.col : '#94a3b8'} className="mono">
                    {isActive ? `${(normW * 100).toFixed(0)}%` : '休眠'}
                  </text>

                  {/* Active Output Combine */}
                  {isActive && (
                    <path
                      d={`M 510 ${y + 18} C 546 ${y + 18}, 548 158, 574 158`}
                      fill="none"
                      stroke={exp.col}
                      strokeWidth={2 + normW * 4}
                    />
                  )}
                </g>
              )
            })}

            {/* Weighted Sum Output */}
            <circle cx="596" cy="158" r="22" fill="#0f766e" />
            <text x="596" y="155" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">Σ</text>
            <text x="596" y="170" textAnchor="middle" fontSize="8.5" fill="#ccfbf1" className="mono">Output</text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
