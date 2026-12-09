import { StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type SysTab = 'rag' | 'kvcache' | 'agent'

interface DocChunk {
  id: string
  title: string
  snippet: string
  x: number
  y: number
  cat: string
}

const DOC_CHUNKS: DocChunk[] = [
  { id: 'D1', title: '2026 財報 Q3', snippet: 'Q3 雲端 AI 營收年增 42%，達 18.5 億元。', x: 1.8, y: 7.8, cat: '財務' },
  { id: 'D2', title: '員工差旅規範', snippet: '高鐵商務艙需主管核准，國內住宿上限 3,500 元。', x: 8.1, y: 7.5, cat: '人資' },
  { id: 'D3', title: '年度營收展望', snippet: '預期 Q4 企業級 RAG 授權合約將帶動毛利攀升。', x: 2.8, y: 6.4, cat: '財務' },
  { id: 'D4', title: '特休請假流程', snippet: '到職滿半年享 3 天特休，需提前 3 日於系統申請。', x: 7.4, y: 6.1, cat: '人資' },
  { id: 'D5', title: 'GPU 叢集維運', snippet: 'vLLM 啟用 PagedAttention 與 KV Cache 吞吐量提升 3.2×。', x: 4.9, y: 2.3, cat: '技術' },
  { id: 'D6', title: '資安權限指南', snippet: '所有 Agent 工具調用須經 OAuth 沙盒最小權限驗證。', x: 6.4, y: 2.9, cat: '技術' },
]

const QUERIES = [
  {
    id: 'q1',
    text: '公司今年 Q3 AI 營收表現如何？',
    x: 2.1,
    y: 7.1,
    answer: '根據檢索到的 [D1] 與 [D3]，公司 Q3 雲端 AI 營收年增 42% 達 18.5 億元，且 Q4 展望樂觀。',
  },
  {
    id: 'q2',
    text: '出差住飯店補助上限是多少？',
    x: 7.8,
    y: 6.9,
    answer: '依據內部文件 [D2] 與 [D4]，國內出差住宿補助上限為 3,500 元，高鐵商務艙需主管核准。',
  },
  {
    id: 'q3',
    text: '如何加速我們的 LLM 推論服務？',
    x: 5.5,
    y: 2.5,
    answer: '參考技術手冊 [D5] 與 [D6]，建議使用 vLLM 搭配 PagedAttention 與 KV Cache，並維持沙盒權限控管。',
  },
]

const AGENT_STEPS = [
  { node: 'goal', label: '1. User Goal', content: '「幫我查台北明天天氣，若會下雨就提醒我帶傘並推薦室內行程。」' },
  { node: 'thought1', label: '2. Thought（思維鏈推理）', content: '我不知道即時天氣預報，必須先呼叫外部氣象查詢工具 get_weather("台北")。' },
  { node: 'action1', label: '3. Action（工具調用）', content: 'Tool Call → get_weather(city="Taipei", day="tomorrow")' },
  { node: 'obs1', label: '4. Observation（環境回傳）', content: 'API 回傳：{ "temp": "21°C", "rain_prob": "85%", "desc": "午後有陣雨" }' },
  { node: 'thought2', label: '5. Thought（綜合判斷）', content: '降雨機率 85% 偏高！我已獲得足夠事實，可以整合帶傘提醒與台北室內展覽建議。' },
  { node: 'final', label: '6. Final Answer（交付結果）', content: '「明天台北氣溫 21°C、降雨機率 85%，記得帶傘！推薦前往故宮或松菸室內展覽。」' },
]

export function RagAgentLab() {
  const [tab, setTab] = useState<SysTab>('rag')
  const [qIdx, setQIdx] = useState(0)
  const [kvLen, setKvLen] = useState(6)
  const [agentStep, setAgentStep] = useState(2)

  const query = QUERIES[qIdx]

  const topDocs = useMemo(() => {
    return DOC_CHUNKS.map((d) => ({
      ...d,
      dist: Math.hypot(d.x - query.x, d.y - query.y),
      sim: Math.max(0.1, 1 - Math.hypot(d.x - query.x, d.y - query.y) / 10),
    }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 2)
  }, [query])

  const topIds = new Set(topDocs.map((d) => d.id))

  // KV Cache computation counts at step t = kvLen
  const noCacheOps = (kvLen * (kvLen + 1)) / 2
  const withCacheOps = kvLen
  const kvSavedPct = ((1 - withCacheOps / noCacheOps) * 100).toFixed(0)

  const activeAgent = AGENT_STEPS[agentStep]

  return (
    <SvgExportFrame
      title={
        tab === 'rag'
          ? 'RAG 檢索增強生成：2D 向量資料庫 Top-2 語義檢索光束'
          : tab === 'kvcache'
            ? `KV Cache 推論加速對比（生成第 ${kvLen} 個 Token 的注意力計算量）`
            : 'AI Agent ReAct（Thought → Action → Observation）自主工具迴圈'
      }
      subtitle={
        tab === 'rag'
          ? '切換查詢問題，看查詢向量如何精準命中最近 2 份知識切片並拼裝 Prompt 消除模型幻覺'
          : tab === 'kvcache'
            ? '左側無快取每次重算全部紅格 O(t²)；右側啟用 KV Cache 直接複用灰格、僅算最新 1 列綠格 O(t)！'
            : '點擊「下一步」逐步追蹤 AI Agent 如何透過外部 API 觀察真實世界並自主完成任務'
      }
      filename={`7.9-llm-systems-${tab}.svg`}
      onReset={() => {
        setQIdx(0)
        setKvLen(6)
        setAgentStep(0)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          {(
            [
              ['rag', 'RAG 向量檢索'],
              ['kvcache', 'KV Cache 加速'],
              ['agent', 'ReAct Agent'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                tab === k ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      }
      footer={
        tab === 'rag' ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-secondary)] font-medium">切換使用者提問：</span>
              {QUERIES.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setQIdx(idx)}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    qIdx === idx ? 'bg-teal-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {q.text}
                </button>
              ))}
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-emerald-500/30 p-3 text-xs space-y-1">
              <div className="font-bold text-emerald-700 dark:text-emerald-300">
                LLM 結合 Top-2 檢索切片（{topDocs.map((d) => `${d.id} ${d.title}`).join(' + ')}）生成有據回答：
              </div>
              <p className="text-[var(--text-primary)]">{query.answer}</p>
            </div>
          </div>
        ) : tab === 'kvcache' ? (
          <div className="space-y-2.5">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">當前已生成序列長度 t（Token 數）</span>
                <strong className="text-teal-600 dark:text-teal-400">
                  t = {kvLen}（KV Cache 省下 {kvSavedPct}% 注意力計算！）
                </strong>
              </div>
              <input type="range" min={2} max={8} step={1} value={kvLen} onChange={(e) => setKvLen(Number(e.target.value))} className="w-full" />
            </label>
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-rose-500/30 p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">無 KV Cache 本步重算格數</div>
                <div className="text-sm font-bold font-mono-code text-rose-600">{noCacheOps} 次點積</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-emerald-500/30 p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">啟用 KV Cache 本步新算格數</div>
                <div className="text-sm font-bold font-mono-code text-emerald-600">{withCacheOps} 次點積（僅最後一列）</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {AGENT_STEPS.map((st, idx) => (
                  <button
                    key={st.label}
                    type="button"
                    onClick={() => setAgentStep(idx)}
                    className={`px-2 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      agentStep === idx ? 'bg-teal-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Step {idx + 1}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAgentStep((s) => (s + 1) % AGENT_STEPS.length)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                下一步狀態
              </button>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-teal-500/30 p-3 text-xs">
              <div className="font-bold text-teal-700 dark:text-teal-300">{activeAgent.label}</div>
              <p className="text-[var(--text-primary)] mt-1 font-mono-code">{activeAgent.content}</p>
            </div>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'rag' ? (
          <svg ref={svgRef} viewBox="0 0 640 305" className="w-full h-auto select-none">
            {/* Left: 2D Vector Store */}
            <text x="24" y="20" fontSize="11" fontWeight="700" fill="var(--text-primary)">
              2D 向量資料庫空間（餘弦相似度 Top-2 檢索）
            </text>
            <rect x="24" y="30" width="320" height="256" rx="8" fill="var(--bg-surface)" stroke="currentColor" strokeOpacity="0.25" />

            {/* Retrieval Laser Beams from Query to Top-2 Chunks */}
            {topDocs.map((d) => {
              const qx = 24 + (query.x / 10) * 320
              const qy = 286 - (query.y / 10) * 256
              const dx = 24 + (d.x / 10) * 320
              const dy = 286 - (d.y / 10) * 256
              return (
                <line
                  key={`bm-${d.id}`}
                  x1={qx}
                  y1={qy}
                  x2={dx}
                  y2={dy}
                  stroke="#0f766e"
                  strokeWidth="2.8"
                  strokeDasharray="5 3"
                />
              )
            })}

            {/* Document Chunk Points */}
            {DOC_CHUNKS.map((d) => {
              const dx = 24 + (d.x / 10) * 320
              const dy = 286 - (d.y / 10) * 256
              const hit = topIds.has(d.id)
              return (
                <g key={d.id}>
                  {hit && <circle cx={dx} cy={dy} r="13" fill="rgba(15,118,110,0.18)" stroke="#0f766e" strokeWidth="2" />}
                  <circle cx={dx} cy={dy} r="6.5" fill={hit ? '#0f766e' : '#64748b'} stroke="#fff" strokeWidth="1.6" />
                  <text x={dx} y={dy - 11} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={hit ? '#0f766e' : 'var(--text-secondary)'}>
                    {d.id} {d.title}
                  </text>
                </g>
              )
            })}

            {/* Query Vector Star */}
            {(() => {
              const qx = 24 + (query.x / 10) * 320
              const qy = 286 - (query.y / 10) * 256
              return (
                <g>
                  <circle cx={qx} cy={qy} r="9" fill="#d97706" stroke="#fff" strokeWidth="2.2" />
                  <text x={qx} y={qy + 22} textAnchor="middle" fontSize="10" fontWeight="700" fill="#d97706">
                    Query 向量
                  </text>
                </g>
              )
            })()}

            {/* Right: Augmented Prompt Assembly */}
            <text x="366" y="20" fontSize="11" fontWeight="700" fill="#0f766e">
              檢索命中切片 → 注入 Prompt Context
            </text>
            {topDocs.map((d, idx) => (
              <g key={`card-${d.id}`}>
                <rect
                  x="366"
                  y={32 + idx * 82}
                  width="254"
                  height="70"
                  rx="9"
                  fill="rgba(15,118,110,0.1)"
                  stroke="#0f766e"
                  strokeWidth="1.6"
                />
                <text x="378" y={52 + idx * 82} fontSize="10.5" fontWeight="700" fill="#0f766e">
                  ✓ Top-{idx + 1}: [{d.id}] {d.title} (sim={d.sim.toFixed(2)})
                </text>
                <text x="378" y={74 + idx * 82} fontSize="9.5" fill="var(--text-primary)">
                  {d.snippet.slice(0, 22)}
                </text>
                <text x="378" y={90 + idx * 82} fontSize="9.5" fill="var(--text-primary)">
                  {d.snippet.slice(22)}
                </text>
              </g>
            ))}

            {/* LLM Generation Box */}
            <rect x="366" y="212" width="254" height="74" rx="10" fill="rgba(59,91,219,0.12)" stroke="#3b5bdb" strokeWidth="1.8" />
            <text x="493" y="238" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#3b5bdb">
              LLM 依據檢索事實施作答
            </text>
            <text x="493" y="258" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              [System] + [Top-2 Chunks] + [User Query]
            </text>
            <text x="493" y="274" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#19946b">
              大幅降低幻覺 · 支援來源引用
            </text>
          </svg>
        ) : tab === 'kvcache' ? (
          <svg ref={svgRef} viewBox="0 0 640 300" className="w-full h-auto select-none">
            <text x="165" y="22" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#d94848">
              無 KV Cache（每次重算全部 {noCacheOps} 格）
            </text>
            <text x="475" y="22" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#19946b">
              啟用 KV Cache（複用快取，僅算新列 {withCacheOps} 格）
            </text>

            {/* Left Matrix: No Cache (all lower triangle recomputed red!) */}
            {Array.from({ length: kvLen }, (_, r) =>
              Array.from({ length: kvLen }, (_, c) => {
                if (c > r) return null
                const sz = 28
                return (
                  <rect
                    key={`nc-${r}-${c}`}
                    x={50 + c * (sz + 2)}
                    y={38 + r * (sz + 2)}
                    width={sz}
                    height={sz}
                    rx="4"
                    fill="#d94848"
                    fillOpacity={r === kvLen - 1 ? 0.9 : 0.52}
                  />
                )
              }),
            )}

            {/* Divider */}
            <line x1="320" y1="20" x2="320" y2="286" stroke="var(--border-subtle)" strokeDasharray="4 4" />

            {/* Right Matrix: With KV Cache (past rows cached slate, only last row active green!) */}
            {Array.from({ length: kvLen }, (_, r) =>
              Array.from({ length: kvLen }, (_, c) => {
                if (c > r) return null
                const sz = 28
                const isNewRow = r === kvLen - 1
                return (
                  <rect
                    key={`kv-${r}-${c}`}
                    x={360 + c * (sz + 2)}
                    y={38 + r * (sz + 2)}
                    width={sz}
                    height={sz}
                    rx="4"
                    fill={isNewRow ? '#19946b' : '#94a3b8'}
                    fillOpacity={isNewRow ? 0.92 : 0.3}
                  />
                )
              }),
            )}
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 295" className="w-full h-auto select-none">
            <defs>
              <marker id="ag-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,1 L6,3.5 L0,6 Z" fill="#0f766e" />
              </marker>
            </defs>

            {/* Goal -> Thought -> Action -> Observation -> Final State Machine */}
            <line x1="126" y1="146" x2="188" y2="146" stroke="#0f766e" strokeWidth="2.2" markerEnd="url(#ag-arr)" />
            {/* ReAct Loop Arrows */}
            <path d="M 294 114 Q 350 48 410 74" fill="none" stroke="#7c3aed" strokeWidth="2.2" markerEnd="url(#ag-arr)" />
            <path d="M 464 114 L 464 176" fill="none" stroke="#d97706" strokeWidth="2.2" markerEnd="url(#ag-arr)" />
            <path d="M 404 212 Q 344 238 294 176" fill="none" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ag-arr)" />
            {/* Exit to Final Answer */}
            <line x1="296" y1="146" x2="522" y2="146" stroke="#19946b" strokeWidth="2.2" strokeDasharray="5 3" markerEnd="url(#ag-arr)" />

            {/* User Goal Node */}
            <rect
              x="20"
              y="116"
              width="106"
              height="60"
              rx="10"
              fill={activeAgent.node === 'goal' ? 'rgba(59,91,219,0.2)' : 'var(--bg-surface)'}
              stroke="#3b5bdb"
              strokeWidth={activeAgent.node === 'goal' ? 2.8 : 1.5}
            />
            <text x="73" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="#3b5bdb">User Goal</text>
            <text x="73" y="160" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">任務輸入</text>

            {/* Thought (LLM Brain) */}
            <rect
              x="192"
              y="112"
              width="104"
              height="68"
              rx="12"
              fill={activeAgent.node.startsWith('thought') ? 'rgba(124,58,237,0.2)' : 'var(--bg-surface)'}
              stroke="#7c3aed"
              strokeWidth={activeAgent.node.startsWith('thought') ? 2.8 : 1.6}
            />
            <text x="244" y="142" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#7c3aed">Thought</text>
            <text x="244" y="160" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">LLM 思維鏈推理</text>

            {/* Action (Tool Call) */}
            <rect
              x="408"
              y="54"
              width="112"
              height="58"
              rx="10"
              fill={activeAgent.node === 'action1' ? 'rgba(217,119,6,0.22)' : 'var(--bg-surface)'}
              stroke="#d97706"
              strokeWidth={activeAgent.node === 'action1' ? 2.8 : 1.6}
            />
            <text x="464" y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill="#d97706">Action</text>
            <text x="464" y="97" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">呼叫外部 API 工具</text>

            {/* Observation (Tool Result) */}
            <rect
              x="408"
              y="180"
              width="112"
              height="58"
              rx="10"
              fill={activeAgent.node === 'obs1' ? 'rgba(2,132,199,0.22)' : 'var(--bg-surface)'}
              stroke="#0284c7"
              strokeWidth={activeAgent.node === 'obs1' ? 2.8 : 1.6}
            />
            <text x="464" y="206" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">Observation</text>
            <text x="464" y="223" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">接收環境事實回傳</text>

            {/* Final Answer */}
            <rect
              x="526"
              y="116"
              width="98"
              height="60"
              rx="10"
              fill={activeAgent.node === 'final' ? 'rgba(25,148,107,0.22)' : 'var(--bg-surface)'}
              stroke="#19946b"
              strokeWidth={activeAgent.node === 'final' ? 2.8 : 1.6}
            />
            <text x="575" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="#19946b">Final Answer</text>
            <text x="575" y="160" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">完成任務回覆</text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
