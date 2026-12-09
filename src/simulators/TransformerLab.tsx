import { Pause, Play, StepForward } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type ArchVariant = 'encoder' | 'decoder'

const STAGES = [
  {
    id: 0,
    name: '1. Token + Positional Embedding',
    desc: '將 "You / learn / fast" 轉成 3 組向量並疊加位置編碼，輸入張量維度 [3 × d_model]。',
  },
  {
    id: 1,
    name: '2. Multi-Head Self-Attention',
    desc: 'Token 之間彼此發射注意力弧線交換全句上下文情報（Token Mixing）；Decoder 模式則遮蔽未來位置。',
  },
  {
    id: 2,
    name: '3. Add & LayerNorm (第一次殘差正規化)',
    desc: '透過旁路殘差捷徑加上原始輸入 (x + Attention(x))，再沿每個 Token 特徵維度獨立正規化。',
  },
  {
    id: 3,
    name: '4. Shared Feed-Forward Network (FFN)',
    desc: '3 個 Token 獨立穿過「共享權重」的兩層升維非線性 MLP（d → 4d → d），各自深度消化情報並提取記憶知識。',
  },
  {
    id: 4,
    name: '5. Add & LayerNorm → Output Vectors',
    desc: '第二次殘差加上 LayerNorm 輸出高語境表徵，可直接送往下一層 Transformer Block 或 LM Head 預測下一個字！',
  },
]

const TOKENS = [
  { text: 'You', col: '#3b5bdb', x: 185, initVec: [0.85, 0.3, 0.45, 0.2], outVec: [0.78, 0.62, 0.55, 0.38] },
  { text: 'learn', col: '#19946b', x: 320, initVec: [0.25, 0.9, 0.35, 0.5], outVec: [0.58, 0.88, 0.72, 0.64] },
  { text: 'fast', col: '#d97706', x: 455, initVec: [0.3, 0.35, 0.92, 0.75], outVec: [0.42, 0.76, 0.88, 0.82] },
]

export function TransformerLab() {
  const [stage, setStage] = useState(1)
  const [variant, setVariant] = useState<ArchVariant>('encoder')
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const t = window.setInterval(() => {
      setStage((s) => (s + 1) % STAGES.length)
    }, 1350)
    return () => window.clearInterval(t)
  }, [playing])

  const activeInfo = STAGES[stage]

  return (
    <SvgExportFrame
      title="完整 Transformer 區塊資料流水線（深度還原附圖三 You / learn / fast）"
      subtitle="按「逐步追蹤」看 3 個 Token 向量依序穿過 Attention、殘差 Add+LayerNorm 與 Shared FFN，並切換 Encoder vs Decoder"
      filename={`7.5-transformer-${variant}-s${stage}.svg`}
      onReset={() => {
        setPlaying(false)
        setStage(1)
        setVariant('encoder')
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setVariant('encoder')}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                variant === 'encoder' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              Encoder (雙向)
            </button>
            <button
              type="button"
              onClick={() => setVariant('decoder')}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                variant === 'decoder' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              Decoder (因果遮罩)
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? '暫停' : '播放管線'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setStage((s) => (s + 1) % STAGES.length)
            }}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            下一步
          </button>
        </div>
      }
      footer={
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setPlaying(false)
                  setStage(st.id)
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  stage === st.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                步驟 {st.id + 1}
              </button>
            ))}
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] border border-teal-500/30 p-3 text-xs">
            <div className="font-bold text-teal-700 dark:text-teal-300">{activeInfo.name}</div>
            <p className="text-[var(--text-secondary)] mt-1 leading-relaxed">{activeInfo.desc}</p>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 375" className="w-full h-auto select-none">
          {/* Header tag */}
          <text x="320" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
            Token + Position（{variant === 'encoder' ? '1-head Encoder · 雙向全句可見' : 'Causal Decoder · 僅可回看過去詞'}）
          </text>

          {/* STAGE 0: Token + Position Pills (You / learn / fast) */}
          {TOKENS.map((t, idx) => (
            <g key={t.text}>
              <rect
                x={t.x - 48}
                y="32"
                width="96"
                height="30"
                rx="8"
                fill={`${t.col}${stage === 0 ? '36' : '1d'}`}
                stroke={t.col}
                strokeWidth={stage === 0 ? 2.6 : 1.6}
              />
              <text x={t.x} y="51" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">
                {t.text}
              </text>
              <text x={t.x + 36} y="43" fontSize="8.5" fontWeight="700" fill={t.col} className="mono">
                p{idx + 1}
              </text>
            </g>
          ))}

          {/* STAGE 1: Attention Web Box */}
          <rect
            x="116"
            y="80"
            width="408"
            height="68"
            rx="11"
            fill={stage === 1 ? 'rgba(15,118,110,0.12)' : 'var(--bg-surface)'}
            stroke={stage === 1 ? '#0f766e' : 'var(--border-subtle)'}
            strokeWidth={stage === 1 ? 2.4 : 1.4}
          />
          <text x="64" y="118" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={stage === 1 ? '#0f766e' : 'var(--text-secondary)'}>
            Attention
          </text>
          {/* Attention Connections */}
          {TOKENS.map((src, i) =>
            TOKENS.map((dst, j) => {
              const blocked = variant === 'decoder' && j > i
              if (blocked) return null
              const isSelf = i === j
              return (
                <path
                  key={`at-${i}-${j}`}
                  d={`M ${src.x} 62 C ${src.x} 102, ${dst.x} 102, ${dst.x} 148`}
                  fill="none"
                  stroke={src.col}
                  strokeOpacity={stage === 1 ? (isSelf ? 0.85 : 0.72) : 0.35}
                  strokeWidth={stage === 1 ? (isSelf ? 2.6 : 2.0) : 1.4}
                  strokeDasharray={!isSelf && variant === 'decoder' ? '4 2' : undefined}
                />
              )
            }),
          )}

          {/* Residual Bypass Arc #1 (Left side) */}
          <path
            d="M 136 47 C 66 47, 66 178, 114 178"
            fill="none"
            stroke="#19946b"
            strokeWidth={stage === 2 ? 3 : 1.8}
            strokeDasharray={stage === 2 ? undefined : '5 3'}
          />
          <text x="72" y="156" textAnchor="middle" fontSize="9" fontWeight="700" fill="#19946b">
            + Residual
          </text>

          {/* STAGE 2: Add + LayerNorm #1 */}
          <rect
            x="116"
            y="162"
            width="408"
            height="34"
            rx="9"
            fill={stage === 2 ? 'rgba(25,148,107,0.18)' : 'var(--bg-surface)'}
            stroke={stage === 2 ? '#19946b' : 'var(--border-subtle)'}
            strokeWidth={stage === 2 ? 2.4 : 1.4}
          />
          <text x="320" y="183" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
            Add + LayerNorm（x + Attention(x)）
          </text>

          {/* Vertical connectors to FFN */}
          {TOKENS.map((t) => (
            <line key={`f1-${t.text}`} x1={t.x} y1="196" x2={t.x} y2="214" stroke={t.col} strokeWidth="2" />
          ))}

          {/* STAGE 3: Shared Feed-Forward Network */}
          <rect
            x="116"
            y="214"
            width="408"
            height="42"
            rx="9"
            fill={stage === 3 ? 'rgba(124,58,237,0.16)' : 'var(--bg-surface)'}
            stroke={stage === 3 ? '#7c3aed' : 'var(--border-subtle)'}
            strokeWidth={stage === 3 ? 2.4 : 1.4}
          />
          <text x="320" y="233" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={stage === 3 ? '#7c3aed' : 'var(--text-primary)'}>
            Shared Feed-Forward Network (MLP: d → 4d → d)
          </text>
          <text x="320" y="248" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
            每個 Token 位置獨立通過同一組非線性 GELU 前饋權重
          </text>

          {/* Residual Bypass Arc #2 (Right side) */}
          <path
            d="M 524 179 C 588 179, 588 289, 526 289"
            fill="none"
            stroke="#19946b"
            strokeWidth={stage === 4 ? 3 : 1.8}
            strokeDasharray={stage === 4 ? undefined : '5 3'}
          />
          <text x="572" y="236" textAnchor="middle" fontSize="9" fontWeight="700" fill="#19946b">
            + Residual
          </text>

          {/* Vertical connectors to Add+LN #2 */}
          {TOKENS.map((t) => (
            <line key={`f2-${t.text}`} x1={t.x} y1="256" x2={t.x} y2="272" stroke={t.col} strokeWidth="2" />
          ))}

          {/* STAGE 4: Add + LayerNorm #2 */}
          <rect
            x="116"
            y="272"
            width="408"
            height="34"
            rx="9"
            fill={stage === 4 ? 'rgba(25,148,107,0.18)' : 'var(--bg-surface)'}
            stroke={stage === 4 ? '#19946b' : 'var(--border-subtle)'}
            strokeWidth={stage === 4 ? 2.4 : 1.4}
          />
          <text x="320" y="293" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
            Add + LayerNorm（z + FFN(z)）
          </text>

          {/* Output Contextual Bar Vectors (Figure 3 bottom row!) */}
          <text x="64" y="346" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={stage === 4 ? '#0f766e' : 'var(--text-secondary)'}>
            Output
          </text>
          {TOKENS.map((t) => {
            const vec = stage >= 2 ? t.outVec : t.initVec
            return (
              <g key={`out-${t.text}`}>
                <line x1={t.x} y1="306" x2={t.x} y2="324" stroke={t.col} strokeWidth="2" />
                <rect
                  x={t.x - 36}
                  y="326"
                  width="72"
                  height="32"
                  rx="6"
                  fill="var(--bg-surface)"
                  stroke={stage === 4 ? t.col : 'var(--border-subtle)'}
                  strokeWidth={stage === 4 ? 2.2 : 1.2}
                />
                {vec.map((v, k) => {
                  const h = Math.max(3, v * 22)
                  return (
                    <rect
                      key={k}
                      x={t.x - 27 + k * 14}
                      y={353 - h}
                      width="10"
                      height={h}
                      rx="1.5"
                      fill={t.col}
                      fillOpacity="0.88"
                    />
                  )
                })}
              </g>
            )
          })}
        </svg>
      )}
    </SvgExportFrame>
  )
}
