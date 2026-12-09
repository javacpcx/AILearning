import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type HeadKey = 'coref' | 'syntax' | 'local'

const TOKENS = ['小貓', '追', '蝴蝶', '因為', '它', '可愛']

// Raw pre-softmax Q·K^T affinity matrices for 3 specialized heads
const HEAD_LOGITS: Record<HeadKey, { name: string; color: string; desc: string; mat: number[][] }> = {
  coref: {
    name: 'Head 1：指代回溯',
    color: '#0f766e',
    desc: '專注捕捉代名詞指向：當查詢「它」時，強力鎖定前面的主詞「小貓」！',
    mat: [
      [2.6, 0.8, 0.5, 0.1, 1.4, 1.2],
      [2.2, 1.6, 2.0, 0.3, 0.4, 0.2],
      [0.6, 1.4, 2.6, 0.2, 0.7, 0.8],
      [0.8, 1.2, 0.9, 2.1, 0.6, 0.7],
      [3.6, 0.3, 1.1, 0.4, 1.2, 1.5], // "它" -> strongly attends to "小貓"!
      [2.5, 0.2, 1.0, 0.3, 2.9, 1.8], // "可愛" -> attends to "它" & "小貓"
    ],
  },
  syntax: {
    name: 'Head 2：動賓語法',
    color: '#3b5bdb',
    desc: '專注主語－動詞－受詞結構：「追」同時強力連結施事者「小貓」與受事者「蝴蝶」。',
    mat: [
      [1.8, 2.8, 0.6, 0.2, 0.4, 0.9],
      [3.1, 1.2, 3.2, 0.3, 0.2, 0.1], // "追" links "小貓" & "蝴蝶"
      [0.7, 3.1, 1.6, 0.4, 0.3, 0.3],
      [0.4, 2.2, 0.8, 1.9, 0.6, 2.0],
      [1.4, 0.5, 0.5, 1.2, 1.6, 2.9],
      [0.8, 0.3, 0.6, 1.6, 2.8, 1.9],
    ],
  },
  local: {
    name: 'Head 3：局部鄰居',
    color: '#d97706',
    desc: '專注相鄰詞彙短語搭配，形成對角線帶狀注意力分佈。',
    mat: [
      [2.8, 2.1, 0.4, 0.1, 0.0, 0.0],
      [2.1, 2.6, 2.2, 0.3, 0.1, 0.0],
      [0.4, 2.1, 2.7, 2.0, 0.3, 0.1],
      [0.1, 0.3, 2.0, 2.6, 2.2, 0.4],
      [0.0, 0.1, 0.3, 2.1, 2.6, 2.3],
      [0.0, 0.0, 0.1, 0.4, 2.3, 2.8],
    ],
  },
}

function softmaxRow(row: number[], scale: number, causalMaxCol: number | null): number[] {
  const scaled = row.map((v, j) => (causalMaxCol !== null && j > causalMaxCol ? -1e9 : v / scale))
  const maxV = Math.max(...scaled)
  const exps = scaled.map((v) => (v < -1e8 ? 0 : Math.exp(v - maxV)))
  const sum = exps.reduce((a, b) => a + b, 0) || 1
  return exps.map((e) => e / sum)
}

export function AttentionLab() {
  const [headKey, setHeadKey] = useState<HeadKey>('coref')
  const [queryIdx, setQueryIdx] = useState(4) // Default "它"
  const [causalMask, setCausalMask] = useState(false)
  const [sqrtDk, setSqrtDk] = useState(1.0)

  const head = HEAD_LOGITS[headKey]

  const weightsMatrix = useMemo(
    () =>
      head.mat.map((row, i) =>
        softmaxRow(row, sqrtDk, causalMask ? i : null),
      ),
    [head, sqrtDk, causalMask],
  )

  const activeWeights = weightsMatrix[queryIdx]

  return (
    <SvgExportFrame
      title="自注意力與多頭注意力（點選左側任意詞彙作為 Query，即時發光注意力弧線）"
      subtitle="切換多頭分工（指代／動賓／局部）與 Decoder 因果遮罩（Causal Mask），觀察右上三角如何被 -∞ 遮蔽歸零"
      filename={`7.4-attention-${headKey}${causalMask ? '-causal' : ''}.svg`}
      onReset={() => {
        setHeadKey('coref')
        setQueryIdx(4)
        setCausalMask(false)
        setSqrtDk(1.0)
      }}
      headerActions={
        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <input
            type="checkbox"
            checked={causalMask}
            onChange={(e) => setCausalMask(e.target.checked)}
          />
          Causal Mask（Decoder 遮罩未來詞）
        </label>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">切換注意力頭：</span>
              {(Object.keys(HEAD_LOGITS) as HeadKey[]).map((hk) => (
                <button
                  key={hk}
                  type="button"
                  onClick={() => setHeadKey(hk)}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    headKey === hk ? 'text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                  style={headKey === hk ? { backgroundColor: HEAD_LOGITS[hk].color } : undefined}
                >
                  {HEAD_LOGITS[hk].name}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">縮放分母 √dₖ（過小時 Softmax 過於尖銳飽和）</span>
              <strong style={{ color: head.color }}>√dₖ = {sqrtDk.toFixed(2)}</strong>
            </div>
            <input type="range" min={0.35} max={2.5} step={0.05} value={sqrtDk} onChange={(e) => setSqrtDk(Number(e.target.value))} className="w-full" />
          </label>

          <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
            <strong style={{ color: head.color }}>{head.name}：</strong>
            {head.desc}
          </p>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 345" className="w-full h-auto select-none">
          <text x="20" y="20" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            點擊詞彙切換 Query（弧線粗細 = 注意力權重）
          </text>
          <text x="358" y="20" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            6 × 6 注意力權重矩陣 softmax(QKᵀ/√dₖ)
          </text>

          {/* Left: Vertical Query -> Key Bipartite Attention Flow */}
          {TOKENS.map((tok, i) => {
            const y = 44 + i * 48
            const isQ = i === queryIdx
            const w = activeWeights[i]
            const masked = causalMask && i > queryIdx
            return (
              <g key={`tok-${i}`}>
                {/* Left Query Token Pill (clickable!) */}
                <g className="cursor-pointer" onClick={() => setQueryIdx(i)}>
                  <rect
                    x="22"
                    y={y}
                    width="64"
                    height="30"
                    rx="7"
                    fill={isQ ? head.color : 'var(--bg-surface)'}
                    stroke={isQ ? head.color : 'var(--border-subtle)'}
                    strokeWidth={isQ ? 2.2 : 1.3}
                  />
                  <text
                    x="54"
                    y={y + 19}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill={isQ ? '#ffffff' : 'var(--text-primary)'}
                  >
                    {tok}
                  </text>
                </g>

                {/* Attention Bézier Beam from active Query to Key i */}
                {!masked && w > 0.01 && (
                  <path
                    d={`M 86 ${44 + queryIdx * 48 + 15} C 156 ${44 + queryIdx * 48 + 15}, 156 ${y + 15}, 218 ${y + 15}`}
                    fill="none"
                    stroke={head.color}
                    strokeOpacity={Math.max(0.14, Math.min(0.95, w * 1.45))}
                    strokeWidth={Math.max(1.2, w * 11)}
                  />
                )}

                {/* Right Key/Value Token Pill */}
                <rect
                  x="220"
                  y={y}
                  width="96"
                  height="30"
                  rx="7"
                  fill={masked ? 'rgba(100,116,139,0.12)' : `${head.color}${Math.round(Math.min(0.45, w * 0.85) * 255).toString(16).padStart(2, '0')}`}
                  stroke={masked ? '#94a3b8' : head.color}
                  strokeOpacity={masked ? 0.45 : Math.max(0.3, w + 0.2)}
                  strokeDasharray={masked ? '3 2' : undefined}
                />
                <text
                  x="248"
                  y={y + 19}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={masked ? '#94a3b8' : 'var(--text-primary)'}
                >
                  {tok}
                </text>
                <text
                  x="308"
                  y={y + 19}
                  textAnchor="end"
                  fontSize="9.5"
                  fontWeight="700"
                  fill={masked ? '#94a3b8' : head.color}
                  className="mono"
                >
                  {masked ? 'MASK' : `${(w * 100).toFixed(0)}%`}
                </text>
              </g>
            )
          })}

          {/* Divider */}
          <line x1="336" y1="16" x2="336" y2="334" stroke="var(--border-subtle)" strokeDasharray="4 4" />

          {/* Right: 6x6 Full Attention Matrix Heatmap */}
          {TOKENS.map((tok, j) => (
            <text key={`col-${j}`} x={402 + j * 40} y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
              {tok}
            </text>
          ))}
          {weightsMatrix.map((row, i) => (
            <g key={`row-${i}`} className="cursor-pointer" onClick={() => setQueryIdx(i)}>
              <text
                x="376"
                y={72 + i * 42}
                textAnchor="end"
                fontSize="10.5"
                fontWeight={i === queryIdx ? '700' : '600'}
                fill={i === queryIdx ? head.color : 'var(--text-secondary)'}
              >
                {TOKENS[i]}
              </text>
              {row.map((val, j) => {
                const masked = causalMask && j > i
                const cx = 384 + j * 40
                const cy = 52 + i * 42
                return (
                  <g key={`cell-${i}-${j}`}>
                    <rect
                      x={cx}
                      y={cy}
                      width="36"
                      height="36"
                      rx="5"
                      fill={
                        masked
                          ? 'rgba(100,116,139,0.15)'
                          : head.color
                      }
                      fillOpacity={masked ? 1 : 0.08 + val * 0.88}
                      stroke={i === queryIdx ? '#f59e0b' : 'var(--border-subtle)'}
                      strokeWidth={i === queryIdx ? 1.8 : 0.8}
                    />
                    <text
                      x={cx + 18}
                      y={cy + 22}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={masked ? '#94a3b8' : val > 0.42 ? '#ffffff' : 'var(--text-primary)'}
                      className="mono"
                    >
                      {masked ? '-∞' : `${(val * 100).toFixed(0)}`}
                    </text>
                  </g>
                )
              })}
            </g>
          ))}
        </svg>
      )}
    </SvgExportFrame>
  )
}
