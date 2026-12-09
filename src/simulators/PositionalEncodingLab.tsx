import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type PeMode = 'rope' | 'sinusoidal'

const BASE_Q = { x: 1.0, y: 0.2 }
const BASE_K = { x: 0.85, y: 0.55 }
const THETA_STEP = 0.36 // radians per token step

function rotate(v: { x: number; y: number }, ang: number) {
  const c = Math.cos(ang)
  const s = Math.sin(ang)
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }
}

export function PositionalEncodingLab() {
  const [mode, setMode] = useState<PeMode>('rope')
  const [posM, setPosM] = useState(2)
  const [posN, setPosN] = useState(5)

  const rope = useMemo(() => {
    const qRot = rotate(BASE_Q, posM * THETA_STEP)
    const kRot = rotate(BASE_K, posN * THETA_STEP)
    const dot = qRot.x * kRot.x + qRot.y * kRot.y
    const rel = posN - posM
    return { qRot, kRot, dot, rel }
  }, [posM, posN])

  // Sinusoidal PE heatmap (12 positions x 16 dims)
  const sinGrid = useMemo(() => {
    const rows = 12
    const cols = 16
    const cells: Array<{ pos: number; dim: number; val: number }> = []
    for (let pos = 0; pos < rows; pos++) {
      for (let dim = 0; dim < cols; dim++) {
        const i = Math.floor(dim / 2)
        const angle = pos / Math.pow(100, (2 * i) / cols)
        const val = dim % 2 === 0 ? Math.sin(angle) : Math.cos(angle)
        cells.push({ pos, dim, val })
      }
    }
    return { rows, cols, cells }
  }, [])

  const shiftBoth = (delta: number) => {
    const nextM = posM + delta
    const nextN = posN + delta
    if (nextM >= 0 && nextM <= 14 && nextN >= 0 && nextN <= 14) {
      setPosM(nextM)
      setPosN(nextN)
    }
  }

  return (
    <SvgExportFrame
      title={
        mode === 'rope'
          ? 'RoPE 旋轉位置編碼幾何模擬（驗證相對距離內積不變性！）'
          : 'Sinusoidal 正弦／餘弦多頻率位置編碼熱圖'
      }
      subtitle={
        mode === 'rope'
          ? '按「同時平移 +1」讓位置 m 與 n 同步前進：兩向量一起旋轉，但相對距離 (n-m) 與內積值紋絲不動！'
          : '左側低維度如快速轉動的秒針辨識鄰近詞，右側高維度如慢速時針追蹤長距離位置'
      }
      filename={`7.3-positional-encoding-${mode}.svg`}
      onReset={() => {
        setPosM(2)
        setPosN(5)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('rope')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              mode === 'rope' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            RoPE 旋轉編碼（現代 LLM）
          </button>
          <button
            type="button"
            onClick={() => setMode('sinusoidal')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              mode === 'sinusoidal' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Sinusoidal 波形熱圖
          </button>
        </div>
      }
      footer={
        mode === 'rope' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-secondary)] font-medium">
                平移不變性驗證（維持相對距離 Δ = {rope.rel} 不變）：
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftBoth(-1)}
                  className="px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-teal-500 cursor-pointer"
                >
                  m, n 同時 -1
                </button>
                <button
                  type="button"
                  onClick={() => shiftBoth(1)}
                  className="px-2.5 py-1 rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer font-semibold"
                >
                  m, n 同時 +1（看內積不變！）
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-indigo-600">Query 位置 m</span>
                  <strong>m = {posM}（旋轉 {(posM * THETA_STEP * 57.3).toFixed(0)}°）</strong>
                </div>
                <input type="range" min={0} max={14} step={1} value={posM} onChange={(e) => setPosM(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-teal-600">Key 位置 n</span>
                  <strong>n = {posN}（旋轉 {(posN * THETA_STEP * 57.3).toFixed(0)}°）</strong>
                </div>
                <input type="range" min={0} max={14} step={1} value={posN} onChange={(e) => setPosN(Number(e.target.value))} className="w-full" />
              </label>
            </div>

            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
              <MathFormula
                latex={String.raw`(R_{${posM}}\mathbf{q})^T (R_{${posN}}\mathbf{k}) = \mathbf{q}^T R_{${rope.rel}}\mathbf{k} = \mathbf{${rope.dot.toFixed(4)}} \quad\big(\text{相對距離 } n-m = ${rope.rel}\big)`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
            <span>藍青色 = +1 ｜ 白色 = 0 ｜ 紅橘色 = -1</span>
            <span>每一橫列皆為該 Token 獨一無二的 16 維多頻率「位置指紋」</span>
          </div>
        )
      }
    >
      {(svgRef) =>
        mode === 'rope' ? (
          <svg ref={svgRef} viewBox="0 0 600 320" className="w-full h-auto select-none">
            <defs>
              <marker id="rp-q" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,1 L7,4 L0,7 Z" fill="#3b5bdb" />
              </marker>
              <marker id="rp-k" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,1 L7,4 L0,7 Z" fill="#0f766e" />
              </marker>
            </defs>

            {/* Left: Rotating 2D Plane */}
            <g transform="translate(185, 162)">
              <circle cx="0" cy="0" r="112" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeDasharray="4 4" />
              <line x1="-130" y1="0" x2="130" y2="0" stroke="currentColor" strokeOpacity="0.22" />
              <line x1="0" y1="-130" x2="0" y2="130" stroke="currentColor" strokeOpacity="0.22" />

              {/* Unrotated ghost vectors */}
              <line x1="0" y1="0" x2={BASE_Q.x * 105} y2={-BASE_Q.y * 105} stroke="#3b5bdb" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="0" y1="0" x2={BASE_K.x * 105} y2={-BASE_K.y * 105} stroke="#0f766e" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Rotated R_m q */}
              <line
                x1="0"
                y1="0"
                x2={rope.qRot.x * 108}
                y2={-rope.qRot.y * 108}
                stroke="#3b5bdb"
                strokeWidth="3.2"
                markerEnd="url(#rp-q)"
              />
              {/* Rotated R_n k */}
              <line
                x1="0"
                y1="0"
                x2={rope.kRot.x * 108}
                y2={-rope.kRot.y * 108}
                stroke="#0f766e"
                strokeWidth="3.2"
                markerEnd="url(#rp-k)"
              />

              <text x={rope.qRot.x * 124} y={-rope.qRot.y * 124 + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#3b5bdb" className="mono">
                R_{posM}q
              </text>
              <text x={rope.kRot.x * 124} y={-rope.kRot.y * 124 + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f766e" className="mono">
                R_{posN}k
              </text>
            </g>

            {/* Right: Token Sequence Ribbon & Dot Product Card */}
            <g transform="translate(362, 46)">
              <text x="0" y="0" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
                序列位置軸（相對位移 Δ = {rope.rel}）
              </text>
              {Array.from({ length: 8 }, (_, idx) => {
                const p = Math.max(0, Math.min(posM, posN) - 1) + idx
                const isM = p === posM
                const isN = p === posN
                return (
                  <g key={p} transform={`translate(${idx * 27}, 16)`}>
                    <rect
                      width="23"
                      height="26"
                      rx="5"
                      fill={isM ? '#3b5bdb' : isN ? '#0f766e' : 'var(--bg-surface)'}
                      stroke={isM ? '#3b5bdb' : isN ? '#0f766e' : 'var(--border-subtle)'}
                    />
                    <text x="11.5" y="17" textAnchor="middle" fontSize="10" fontWeight="700" fill={isM || isN ? '#fff' : 'var(--text-secondary)'} className="mono">
                      {p}
                    </text>
                  </g>
                )
              })}

              {/* Score Card */}
              <rect x="0" y="72" width="214" height="154" rx="12" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
              <text x="16" y="98" fontSize="10.5" fontWeight="700" fill="var(--text-secondary)">RoPE 旋轉後內積分數</text>
              <text x="16" y="132" fontSize="26" fontWeight="700" fill="#0f766e" className="mono">
                {rope.dot.toFixed(4)}
              </text>
              <line x1="16" y1="148" x2="198" y2="148" stroke="var(--border-subtle)" />
              <text x="16" y="170" fontSize="10.5" fill="var(--text-secondary)">
                絕對位置：m={posM}, n={posN}
              </text>
              <text x="16" y="190" fontSize="10.5" fontWeight="700" fill="#d97706">
                相對距離：n - m = {rope.rel} 步
              </text>
              <text x="16" y="210" fontSize="9.5" fill="var(--text-secondary)">
                同時平移 m, n，內積值精確恆定！
              </text>
            </g>
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 600 320" className="w-full h-auto select-none">
            <text x="58" y="22" fontSize="11" fontWeight="700" fill="var(--text-primary)">
              維度索引 Dim (0 = 高頻快波 → 15 = 低頻慢波)
            </text>
            {sinGrid.cells.map((cell) => {
              const x = 58 + cell.dim * 32
              const y = 34 + cell.pos * 22
              const fill =
                cell.val >= 0
                  ? `rgba(15,118,110,${(0.1 + cell.val * 0.85).toFixed(2)})`
                  : `rgba(217,72,72,${(0.1 + Math.abs(cell.val) * 0.85).toFixed(2)})`
              return (
                <rect key={`${cell.pos}-${cell.dim}`} x={x} y={y} width="30" height="20" rx="3" fill={fill} />
              )
            })}
            {Array.from({ length: 12 }, (_, pos) => (
              <text key={pos} x="50" y={48 + pos * 22} textAnchor="end" fontSize="9.5" fill="var(--text-secondary)" className="mono">
                pos {pos}
              </text>
            ))}
            {[0, 4, 8, 12, 15].map((d) => (
              <text key={d} x={73 + d * 32} y="312" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">
                d={d}
              </text>
            ))}
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
