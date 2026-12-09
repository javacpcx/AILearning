import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Rollout {
  id: number
  label: string
  thought: string
  answer: string
}

const ROLLOUTS: Rollout[] = [
  { id: 0, label: 'o₁', thought: '3x = 15 → x = 5 → 5² - 1', answer: '= 24' },
  { id: 1, label: 'o₂', thought: '3x = 22 - 7 = 15 → 25 - 1', answer: '= 24' },
  { id: 2, label: 'o₃', thought: '3x = 29 → x ≈ 9.6 (移項出錯)', answer: '= 91' },
  { id: 3, label: 'o₄', thought: 'x = 5，但忘記減 1', answer: '= 25' },
]

const BUDGETS = [64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384]

export function ReasoningGrpoLab() {
  const [tab, setTab] = useState<'grpo' | 'ttc'>('grpo')
  // Verifiable rewards r_i in {0, 1}
  const [rewards, setRewards] = useState<number[]>([1, 1, 0, 0])
  // Test-Time Compute budget slider index 0..8
  const [budgetIdx, setBudgetIdx] = useState<number>(5)
  const [difficulty, setDifficulty] = useState<'std' | 'hard'>('std')

  const toggleReward = (idx: number) => {
    setRewards((prev) => prev.map((r, i) => (i === idx ? (r === 1 ? 0 : 1) : r)))
  }

  const grpo = useMemo(() => {
    const n = rewards.length
    const mean = rewards.reduce((a, b) => a + b, 0) / n
    const variance = rewards.reduce((acc, r) => acc + (r - mean) ** 2, 0) / n
    const std = Math.sqrt(variance)
    const advantages = rewards.map((r) => (std < 1e-6 ? 0 : (r - mean) / (std + 1e-4)))
    const zeroGrad = std < 1e-6
    return { mean, std, advantages, zeroGrad }
  }, [rewards])

  // Test-Time Compute scaling curves
  const ttc = useMemo(() => {
    const baseDirect = difficulty === 'std' ? 42 : 18
    const pts = BUDGETS.map((tokens, i) => {
      const logProgress = i / (BUDGETS.length - 1) // 0..1
      const direct = baseDirect
      const bestOfN = Math.min(92, baseDirect + (difficulty === 'std' ? 28 : 24) * Math.pow(logProgress, 0.85))
      const rlCot = Math.min(96, baseDirect + (difficulty === 'std' ? 50 : 62) * Math.pow(logProgress, 0.78))
      return { tokens, i, direct, bestOfN, rlCot }
    })
    return { pts, current: pts[budgetIdx] }
  }, [budgetIdx, difficulty])

  const CHART = { x: 64, y: 46, w: 356, h: 214 }
  const toX = (idx: number) => CHART.x + (idx / (BUDGETS.length - 1)) * CHART.w
  const toY = (acc: number) => CHART.y + CHART.h - (acc / 100) * CHART.h

  return (
    <SvgExportFrame
      title={
        tab === 'grpo'
          ? 'GRPO（群組相對策略優化）無 Critic 獎勵正規化模擬器'
          : 'Test-Time Compute 推理期算力擴展律（Scaling Law）'
      }
      subtitle={
        tab === 'grpo'
          ? '點擊下方 4 條推理軌跡 o₁–o₄ 切換對錯（rᵢ ∈ {0, 1}），即時觀察組內相對優勢 Aᵢ 如何推動正確思維鏈、壓制錯誤軌跡'
          : '拖曳思考 Token 預算，比較「直接作答」、「多次採樣投票」與「RL 深度思考＋自我驗證」的準確率擴展曲線'
      }
      filename={tab === 'grpo' ? '9.2-grpo-reasoning.svg' : '9.2-test-time-compute.svg'}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('grpo')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'grpo' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            GRPO 群組優勢
          </button>
          <button
            type="button"
            onClick={() => setTab('ttc')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'ttc' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Test-Time Compute
          </button>
        </div>
      }
      onReset={() => {
        setRewards([1, 1, 0, 0])
        setBudgetIdx(5)
        setDifficulty('std')
      }}
      footer={
        tab === 'grpo' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">快速情境預設：</span>
              {(
                [
                  ['2 對 2 錯（平衡）', [1, 1, 0, 0]],
                  ['1 對 3 錯（難題突破）', [1, 0, 0, 0]],
                  ['3 對 1 錯（穩固）', [1, 1, 1, 0]],
                  ['全對（優勢歸零）', [1, 1, 1, 1]],
                ] as const
              ).map(([label, arr]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setRewards([...arr])}
                  className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-violet-400 font-medium cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\bar{r} = ${grpo.mean.toFixed(2)},\;\; \sigma_r = ${grpo.std.toFixed(2)} \;\Longrightarrow\; A_i = \frac{r_i - ${grpo.mean.toFixed(2)}}{${grpo.std.toFixed(2)} + \epsilon} = [${grpo.advantages.map((a) => (a >= 0 ? `+${a.toFixed(2)}` : a.toFixed(2))).join(',\\; ')}]`}
              />
            </div>

            {grpo.zeroGrad ? (
              <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
                <strong>零梯度現象：</strong>當組內 4 條回答全部答對（或全部答錯）時，標準差 σ = 0，所有優勢 Aᵢ = 0，策略無法學到新訊號！因此實務上必須挑選「難度適中、偶爾答對偶爾答錯」的題目進行 RL 訓練。
              </p>
            ) : (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                <strong>為何 GRPO 成為 DeepSeek-R1 核心？</strong>傳統 PPO 必須額外維護一個與 LLM 同樣龐大的 Critic 價值網路來估計基準線 V(s)；GRPO 改為「同題採樣 G 條軌跡、以組內平均分當基準」，直接省下近 50% 顯存，並靠可驗證規則獎勵（數學／程式單元測試）自發湧現反思與驗算能力。
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>思考鏈 Token 預算（Thinking Budget）</span>
                  <strong className="text-violet-600">{ttc.current.tokens.toLocaleString()} tokens</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={BUDGETS.length - 1}
                  step={1}
                  value={budgetIdx}
                  onChange={(e) => setBudgetIdx(Number(e.target.value))}
                  className="w-full"
                />
              </label>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-[var(--text-secondary)] font-semibold">題庫難度：</span>
                <button
                  type="button"
                  onClick={() => setDifficulty('std')}
                  className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                    difficulty === 'std'
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  標準推理題
                </button>
                <button
                  type="button"
                  onClick={() => setDifficulty('hard')}
                  className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                    difficulty === 'hard'
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  奧數競賽題 (AIME)
                </button>
              </div>
            </div>
            <p className="text-[var(--text-secondary)]">
              <strong>第二條擴展律：</strong>即使模型參數量固定不動，只要允許模型在推理期多花思考 Token 進行拆解、回溯與自我驗證，準確率仍會隨 <span className="font-mono-code">log(Tokens)</span> 穩定攀升（從 {ttc.current.direct.toFixed(0)}% →{' '}
              <strong className="text-violet-600">{ttc.current.rlCot.toFixed(1)}%</strong>）。
            </p>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'grpo' ? (
          <svg ref={svgRef} viewBox="0 0 640 335" className="w-full h-auto select-none">
            {/* Prompt Box */}
            <rect
              x="20"
              y="14"
              width="370"
              height="44"
              rx="10"
              fill="#7c3aed"
              fillOpacity="0.1"
              stroke="#7c3aed"
              strokeWidth="1.6"
            />
            <text x="34" y="33" fontSize="10" fontWeight="700" fill="#7c3aed">
              輸入數學題 q（策略模型 π_θ 平行採樣 G = 4 條思維鏈）
            </text>
            <text x="34" y="49" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="var(--text-primary)">
              若 3x + 7 = 22，求 x² - 1 = ?　（標準驗證答案：24）
            </text>

            {/* No Critic Badge */}
            <rect
              x="404"
              y="14"
              width="216"
              height="44"
              rx="10"
              fill="#10b981"
              fillOpacity="0.1"
              stroke="#10b981"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <text x="512" y="33" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#059669">
              ✕ 移除 PPO Critic 價值網路
            </text>
            <text x="512" y="49" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              組平均 r̄ = {grpo.mean.toFixed(2)} · 標準差 σ = {grpo.std.toFixed(2)}
            </text>

            {/* 4 Rollout Rows */}
            {ROLLOUTS.map((ro, i) => {
              const r = rewards[i]
              const adv = grpo.advantages[i]
              const y = 76 + i * 62
              const isPos = adv > 0.01
              const isNeg = adv < -0.01
              const barCenter = 515
              const barLen = Math.min(82, Math.abs(adv) * 44)

              return (
                <g key={ro.id}>
                  {/* Clickable Rollout Card */}
                  <g className="cursor-pointer" onClick={() => toggleReward(i)}>
                    <rect
                      x="20"
                      y={y}
                      width="302"
                      height="50"
                      rx="10"
                      fill="var(--bg-surface)"
                      stroke={r === 1 ? '#10b981' : '#e11d48'}
                      strokeWidth="1.8"
                    />
                    <rect
                      x="20"
                      y={y}
                      width="36"
                      height="50"
                      rx="10"
                      fill={r === 1 ? '#10b981' : '#e11d48'}
                      fillOpacity="0.16"
                    />
                    <text x="38" y={y + 30} textAnchor="middle" fontSize="12" fontWeight="800" fill={r === 1 ? '#059669' : '#e11d48'}>
                      {ro.label}
                    </text>
                    <text x="66" y={y + 21} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                      &lt;think&gt; {ro.thought} &lt;/think&gt;
                    </text>
                    <text x="66" y={y + 39} fontSize="10" fontWeight="700" fill="var(--text-primary)">
                      輸出 {r === 1 ? '= 24' : ro.answer === '= 24' ? '= 19' : ro.answer}　
                      <tspan fill={r === 1 ? '#059669' : '#e11d48'}>
                        {r === 1 ? '✓ 驗證通過 (r=1)' : '✗ 驗證失敗 (r=0)'}
                      </tspan>
                    </text>
                  </g>

                  {/* Connector arrow */}
                  <line x1="324" y1={y + 25} x2="364" y2={y + 25} stroke="#94a3b8" strokeWidth="1.6" />
                  <polygon points={`364,${y + 21} 372,${y + 25} 364,${y + 29}`} fill="#94a3b8" />

                  {/* Advantage Bar Area */}
                  <rect
                    x="376"
                    y={y}
                    width="244"
                    height="50"
                    rx="10"
                    fill="var(--bg-surface-alt)"
                    stroke="var(--border-subtle)"
                  />
                  {/* Zero Axis */}
                  <line x1={barCenter} y1={y + 8} x2={barCenter} y2={y + 42} stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="2 2" />

                  {/* Bar */}
                  {isPos && (
                    <rect x={barCenter} y={y + 15} width={barLen} height="20" rx="5" fill="#10b981" />
                  )}
                  {isNeg && (
                    <rect x={barCenter - barLen} y={y + 15} width={barLen} height="20" rx="5" fill="#e11d48" />
                  )}

                  {/* Advantage numeric readout */}
                  <text
                    x="388"
                    y={y + 22}
                    fontSize="9.5"
                    fontWeight="700"
                    fill="var(--text-secondary)"
                  >
                    相對優勢 A{i + 1}
                  </text>
                  <text
                    x="388"
                    y={y + 38}
                    fontSize="12"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                    fill={isPos ? '#059669' : isNeg ? '#e11d48' : '#64748b'}
                  >
                    {adv >= 0 ? '+' : ''}
                    {adv.toFixed(2)}
                  </text>
                  <text
                    x="612"
                    y={y + 29}
                    textAnchor="end"
                    fontSize="8.5"
                    fontWeight="700"
                    fill={isPos ? '#059669' : isNeg ? '#e11d48' : '#64748b'}
                  >
                    {isPos ? '↑ 強化機率' : isNeg ? '↓ 壓抑機率' : '— 無更新'}
                  </text>
                </g>
              )
            })}

            <text x="320" y="326" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              提示：點擊左側任一條思維鏈卡片即可切換其驗證結果（r = 1 ↔ 0），觀察整個群組優勢的即時連動
            </text>
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 335" className="w-full h-auto select-none">
            {/* Axes & Grid */}
            <text x={CHART.x + CHART.w / 2} y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
              測試期運算擴展曲線：思考 Token 數 vs 準確率 (%)
            </text>
            <rect
              x={CHART.x}
              y={CHART.y}
              width={CHART.w}
              height={CHART.h}
              rx="10"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />

            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line
                  x1={CHART.x}
                  y1={toY(v)}
                  x2={CHART.x + CHART.w}
                  y2={toY(v)}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                />
                <text x={CHART.x - 8} y={toY(v) + 4} textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                  {v}%
                </text>
              </g>
            ))}

            {BUDGETS.map((b, i) => (
              <g key={b}>
                <line
                  x1={toX(i)}
                  y1={CHART.y}
                  x2={toX(i)}
                  y2={CHART.y + CHART.h}
                  stroke="var(--border-subtle)"
                  strokeOpacity="0.45"
                />
                {i % 2 === 0 && (
                  <text x={toX(i)} y={CHART.y + CHART.h + 16} textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                    {b >= 1024 ? `${b / 1024}K` : b}
                  </text>
                )}
              </g>
            ))}
            <text x={CHART.x + CHART.w / 2} y={CHART.y + CHART.h + 34} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
              推理思考預算 Thinking Tokens（對數尺度 Log Scale）
            </text>

            {/* Curves */}
            <path
              d={ttc.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.i)} ${toY(p.direct)}`).join(' ')}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
            <path
              d={ttc.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.i)} ${toY(p.bestOfN)}`).join(' ')}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.4"
            />
            <path
              d={ttc.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.i)} ${toY(p.rlCot)}`).join(' ')}
              fill="none"
              stroke="#7c3aed"
              strokeWidth="3.2"
            />

            {/* Vertical current budget indicator */}
            <line
              x1={toX(budgetIdx)}
              y1={CHART.y}
              x2={toX(budgetIdx)}
              y2={CHART.y + CHART.h}
              stroke="#7c3aed"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle cx={toX(budgetIdx)} cy={toY(ttc.current.direct)} r="4.5" fill="#94a3b8" stroke="#fff" strokeWidth="1.5" />
            <circle cx={toX(budgetIdx)} cy={toY(ttc.current.bestOfN)} r="5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
            <circle cx={toX(budgetIdx)} cy={toY(ttc.current.rlCot)} r="6.5" fill="#7c3aed" stroke="#fff" strokeWidth="2" />

            {/* Right Metrics & Loop Panel */}
            <rect
              x="438"
              y="46"
              width="184"
              height="214"
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />
            <text x="530" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
              當前預算：{ttc.current.tokens.toLocaleString()} tok
            </text>

            {/* 3 Strategy Readouts */}
            {[
              { name: 'RL 長思考 (o1/R1)', val: ttc.current.rlCot, color: '#7c3aed', y: 84 },
              { name: 'Best-of-N 投票', val: ttc.current.bestOfN, color: '#0284c7', y: 126 },
              { name: '直接作答 (0 思考)', val: ttc.current.direct, color: '#64748b', y: 168 },
            ].map((m) => (
              <g key={m.name}>
                <text x="452" y={m.y + 12} fontSize="9.5" fontWeight="700" fill={m.color}>
                  {m.name}
                </text>
                <text x="608" y={m.y + 12} textAnchor="end" fontSize="11" fontWeight="800" fontFamily="JetBrains Mono, monospace" fill={m.color}>
                  {m.val.toFixed(1)}%
                </text>
                <rect x="452" y={m.y + 19} width="156" height="8" rx="4" fill="var(--bg-surface-alt)" />
                <rect x="452" y={m.y + 19} width={(m.val / 100) * 156} height="8" rx="4" fill={m.color} />
              </g>
            ))}

            {/* Self-verification loop note */}
            <rect x="450" y="212" width="160" height="36" rx="8" fill="#7c3aed" fillOpacity="0.1" stroke="#7c3aed" strokeWidth="1.2" />
            <text x="530" y="227" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c3aed">
              思考迴圈（Aha Moment）
            </text>
            <text x="530" y="241" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
              拆解 → 驗算 → 發現矛盾 → 回溯
            </text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
