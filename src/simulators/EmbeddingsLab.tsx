import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type CaseKey = 'dogMan' | 'applePolysemy'

interface EmbCase {
  title: string
  sentA: [string, string, string]
  sentB: [string, string, string]
  staticVecs: Record<string, number[]>
  ctxA: [number[], number[], number[]]
  ctxB: [number[], number[], number[]]
  note: string
}

const CASES: Record<CaseKey, EmbCase> = {
  // Exact faithful tribute to Figure 2: "dog bites man" vs "man bites dog"
  dogMan: {
    title: '附圖二語序對比：dog bites man vs man bites dog',
    sentA: ['dog', 'bites', 'man'],
    sentB: ['man', 'bites', 'dog'],
    staticVecs: {
      dog: [0.85, 0.45, 0.72, 0.3],
      bites: [0.25, 0.88, 0.32, 0.55],
      man: [0.42, 0.3, 0.65, 0.88],
    },
    // Contextual Transformer shifts vectors depending on subject vs object role!
    ctxA: [
      [0.92, 0.72, 0.35, 0.22], // dog = active subject
      [0.45, 0.9, 0.4, 0.35],
      [0.2, 0.38, 0.58, 0.82], // man = bitten object
    ],
    ctxB: [
      [0.24, 0.82, 0.78, 0.94], // man = active subject (unusual headline!)
      [0.32, 0.86, 0.7, 0.72],
      [0.52, 0.22, 0.84, 0.48], // dog = bitten object
    ],
    note: '靜態查表因加法滿足交換律，Mean Pooling 後 zA 與 zB 100% 相同；右側 Transformer 加入位置編碼與 Attention 後成功區分主受詞！',
  },
  applePolysemy: {
    title: '中文一詞多義：吃 甜 蘋果 vs 買 新 蘋果',
    sentA: ['吃', '甜', '蘋果'],
    sentB: ['買', '新', '蘋果'],
    staticVecs: {
      吃: [0.88, 0.7, 0.2, 0.15],
      甜: [0.82, 0.85, 0.18, 0.2],
      買: [0.2, 0.28, 0.84, 0.78],
      新: [0.25, 0.35, 0.78, 0.9],
      蘋果: [0.55, 0.52, 0.54, 0.56], // Ambiguous fixed average vector
    },
    ctxA: [
      [0.9, 0.76, 0.15, 0.12],
      [0.85, 0.9, 0.16, 0.18],
      [0.92, 0.88, 0.14, 0.15], // 蘋果 -> shifted strongly to fruit dimensions!
    ],
    ctxB: [
      [0.15, 0.22, 0.88, 0.82],
      [0.18, 0.26, 0.85, 0.94],
      [0.12, 0.2, 0.92, 0.9], // 蘋果 -> shifted strongly to tech product dimensions!
    ],
    note: '同樣是「蘋果」一詞：靜態查表永遠給出固定向量 [0.55, 0.52, 0.54, 0.56]，語境 Transformer 則根據「吃甜」與「買新」將它動態投影至水果或科技維度！',
  },
}

function meanPool(vecs: number[][]): number[] {
  const d = vecs[0].length
  return Array.from({ length: d }, (_, k) => vecs.reduce((s, v) => s + v[k], 0) / vecs.length)
}

function cosine(a: number[], b: number[]): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8)
}

function MiniBarVec({ x, y, vals, color }: { x: number; y: number; vals: number[]; color: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width="62" height="24" rx="4" fill="var(--bg-surface)" stroke={color} strokeOpacity="0.55" strokeWidth="1.2" />
      {vals.map((v, i) => {
        const h = Math.max(2, v * 17)
        return (
          <rect
            key={i}
            x={7 + i * 13}
            y={20 - h}
            width="9"
            height={h}
            rx="1.5"
            fill={color}
            fillOpacity="0.88"
          />
        )
      })}
    </g>
  )
}

export function EmbeddingsLab() {
  const [caseKey, setCaseKey] = useState<CaseKey>('dogMan')
  const [activeSent, setActiveSent] = useState<'A' | 'B'>('A')

  const c = CASES[caseKey]
  const tokens = activeSent === 'A' ? c.sentA : c.sentB

  const stats = useMemo(() => {
    const statA = c.sentA.map((w) => c.staticVecs[w])
    const statB = c.sentB.map((w) => c.staticVecs[w])
    const zStatA = meanPool(statA)
    const zStatB = meanPool(statB)
    const zCtxA = meanPool(c.ctxA)
    const zCtxB = meanPool(c.ctxB)

    return {
      activeStatVecs: activeSent === 'A' ? statA : statB,
      activeCtxVecs: activeSent === 'A' ? c.ctxA : c.ctxB,
      zStatA,
      zStatB,
      zCtxA,
      zCtxB,
      cosStatic: cosine(zStatA, zStatB),
      cosCtx: cosine(zCtxA, zCtxB),
    }
  }, [c, activeSent])

  const tokenColors = ['#19946b', '#d97706', '#7c3aed']

  return (
    <SvgExportFrame
      title="靜態 vs 上下文詞嵌入架構對比（深度還原附圖二 Text Embeddings）"
      subtitle="點擊切換「句 A」與「句 B」，對照左側 Static Lookup 與右側 Contextual Transformer 在 Mean Pooling 後的向量差異"
      filename={`7.2-static-vs-contextual-${caseKey}.svg`}
      onReset={() => {
        setCaseKey('dogMan')
        setActiveSent('A')
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setActiveSent('A')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              activeSent === 'A' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            句 A：{c.sentA.join(' ')}
          </button>
          <button
            type="button"
            onClick={() => setActiveSent('B')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              activeSent === 'B' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            句 B：{c.sentB.join(' ')}
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">對照案例：</span>
            {(Object.keys(CASES) as CaseKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setCaseKey(k)
                  setActiveSent('A')
                }}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  caseKey === k ? 'bg-teal-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                {CASES[k].title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-rose-500/30 p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">Static 靜態句向量相似度 cos(zA, zB)</div>
              <div className="text-sm font-bold font-mono-code text-rose-600">
                {stats.cosStatic.toFixed(3)} {stats.cosStatic > 0.999 ? '（完全盲目無法區分！）' : '（詞彙重疊偏高）'}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-emerald-500/30 p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">Contextual 語境句向量相似度 cos(zA, zB)</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600">
                {stats.cosCtx.toFixed(3)}（精準拉開語意距離 ✓）
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
            {c.note}
          </p>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 375" className="w-full h-auto select-none">
          {/* Center vertical divider */}
          <line x1="320" y1="12" x2="320" y2="364" stroke="var(--border-subtle)" strokeWidth="1.5" strokeDasharray="5 4" />

          {/* Column Titles */}
          <text x="160" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--text-primary)">
            Static（靜態查表嵌入）
          </text>
          <text x="480" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f766e">
            Contextual（Transformer 語境嵌入）
          </text>

          {/* ================= LEFT: STATIC PIPELINE ================= */}
          {/* Top Input Tokens */}
          {tokens.map((tok, i) => (
            <g key={`st-tok-${i}`}>
              <rect
                x={36 + i * 86}
                y="38"
                width="74"
                height="24"
                rx="6"
                fill={`${tokenColors[i]}22`}
                stroke={tokenColors[i]}
                strokeWidth="1.5"
              />
              <text x={73 + i * 86} y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                {tok}
              </text>
              <line x1={73 + i * 86} y1="62" x2={73 + i * 86} y2="80" stroke={tokenColors[i]} strokeWidth="1.4" strokeDasharray="3 2" />
            </g>
          ))}

          {/* Learned Lookup Table Box */}
          <rect x="36" y="82" width="248" height="96" rx="10" fill="rgba(59,91,219,0.06)" stroke="#3b5bdb" strokeOpacity="0.45" strokeWidth="1.4" />
          <text x="160" y="99" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3b5bdb">
            Learned Lookup Table（固定字典）
          </text>
          {tokens.map((tok, i) => (
            <g key={`lu-${i}`}>
              <text x="86" y={122 + i * 22} textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">
                {tok}
              </text>
              {/* Static horizontal mini bar representation */}
              {stats.activeStatVecs[i].map((v, k) => (
                <rect
                  key={k}
                  x={98 + k * 42}
                  y={112 + i * 22}
                  width={Math.max(4, v * 36)}
                  height="11"
                  rx="2"
                  fill={tokenColors[i]}
                  fillOpacity="0.82"
                />
              ))}
            </g>
          ))}

          {/* Lookup Output Bars */}
          {stats.activeStatVecs.map((vec, i) => (
            <g key={`sv-${i}`}>
              <line x1={73 + i * 86} y1="178" x2={73 + i * 86} y2="194" stroke={tokenColors[i]} strokeWidth="1.4" />
              <MiniBarVec x={42 + i * 86} y={196} vals={vec} color={tokenColors[i]} />
              <line x1={73 + i * 86} y1="220" x2="160" y2="250" stroke="#64748b" strokeOpacity="0.5" strokeWidth="1.3" />
            </g>
          ))}

          {/* Mean Pooling Yellow Circle (Figure 2 icon!) */}
          <circle cx="160" cy="264" r="17" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
          <text x="160" y="268" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#854d0e">avg</text>
          <text x="186" y="268" fontSize="9.5" fontWeight="600" fill="var(--text-secondary)">Mean pooling</text>

          {/* Bottom Stored Vectors zA vs zB (Static) */}
          <line x1="160" y1="281" x2="160" y2="298" stroke="#ca8a04" strokeWidth="1.8" />
          <MiniBarVec x={68} y={302} vals={stats.zStatA} color="#3b5bdb" />
          <text x="160" y="319" textAnchor="middle" fontSize="14" fontWeight="700" fill="#d94848">
            {stats.cosStatic > 0.999 ? '=' : '≈'}
          </text>
          <MiniBarVec x={190} y={302} vals={stats.zStatB} color="#3b5bdb" />
          <text x="99" y="340" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-secondary)" className="mono">zA</text>
          <text x="221" y="340" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-secondary)" className="mono">zB</text>
          <text x="160" y="358" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#d94848">
            {stats.cosStatic > 0.999 ? 'Same vector（語序完全遺失）' : '固定詞義無法區分語境'}
          </text>

          {/* ================= RIGHT: CONTEXTUAL TRANSFORMER PIPELINE ================= */}
          {tokens.map((tok, i) => (
            <g key={`ct-tok-${i}`}>
              <rect
                x={356 + i * 86}
                y="38"
                width="74"
                height="24"
                rx="6"
                fill={`${tokenColors[i]}22`}
                stroke={tokenColors[i]}
                strokeWidth="1.5"
              />
              <text x={393 + i * 86} y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                {tok}
              </text>
              <line x1={393 + i * 86} y1="62" x2={393 + i * 86} y2="80" stroke={tokenColors[i]} strokeWidth="1.4" />
            </g>
          ))}

          {/* Transformer Dashed Container with Pos ①②③ + Attention Arcs */}
          <rect
            x="352"
            y="82"
            width="256"
            height="142"
            rx="12"
            fill="rgba(15,118,110,0.06)"
            stroke="#0f766e"
            strokeWidth="1.6"
            strokeDasharray="6 3"
          />
          <text x="480" y="99" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f766e">
            Transformer（位置編碼 ＋ Self-Attention）
          </text>

          {/* Position badges ① ② ③ */}
          {[1, 2, 3].map((p, i) => (
            <g key={`pos-${p}`}>
              <circle cx={393 + i * 86} cy="116" r="9.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.4" />
              <text x={393 + i * 86} y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill="#854d0e" className="mono">
                {p}
              </text>
            </g>
          ))}
          <text x="596" y="119" textAnchor="end" fontSize="8.5" fontWeight="600" fill="#ca8a04">pos</text>

          {/* Cross-token Attention Web Arcs */}
          <g fill="none" strokeOpacity="0.72">
            <path d="M 393 130 Q 436 164 479 182" stroke="#19946b" strokeWidth="1.9" />
            <path d="M 393 130 Q 480 156 565 182" stroke="#19946b" strokeWidth="1.4" strokeDasharray="3 2" />
            <path d="M 479 130 Q 436 156 393 182" stroke="#d97706" strokeWidth="1.9" />
            <path d="M 479 130 Q 522 156 565 182" stroke="#d97706" strokeWidth="2.1" />
            <path d="M 565 130 Q 480 162 393 182" stroke="#7c3aed" strokeWidth="1.6" />
            <path d="M 565 130 Q 522 162 479 182" stroke="#7c3aed" strokeWidth="1.8" />
          </g>
          <rect x="448" y="146" width="64" height="17" rx="8" fill="var(--bg-surface)" stroke="#0f766e" strokeOpacity="0.4" />
          <text x="480" y="158" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e">Attention</text>

          {/* Contextualized output bar vectors */}
          {stats.activeCtxVecs.map((vec, i) => (
            <g key={`cv-${i}`}>
              <MiniBarVec x={362 + i * 86} y={186} vals={vec} color="#0f766e" />
              <line x1={393 + i * 86} y1="210" x2="480" y2="250" stroke="#0f766e" strokeOpacity="0.55" strokeWidth="1.4" />
            </g>
          ))}

          {/* Mean Pooling Circle (Contextual) */}
          <circle cx="480" cy="264" r="17" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
          <text x="480" y="268" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#854d0e">avg</text>
          <text x="506" y="268" fontSize="9.5" fontWeight="600" fill="var(--text-secondary)">Mean pooling</text>

          {/* Bottom Stored Vectors zA ≠ zB (Contextual) */}
          <line x1="480" y1="281" x2="480" y2="298" stroke="#0f766e" strokeWidth="1.8" />
          <MiniBarVec x={388} y={302} vals={stats.zCtxA} color="#0f766e" />
          <text x="480" y="319" textAnchor="middle" fontSize="14" fontWeight="700" fill="#19946b">≠</text>
          <MiniBarVec x={510} y={302} vals={stats.zCtxB} color="#7c3aed" />
          <text x="419" y="340" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e" className="mono">zA</text>
          <text x="541" y="340" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#7c3aed" className="mono">zB</text>
          <text x="480" y="358" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#19946b">
            Can differ ✓（完整保留語境與語序）
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
