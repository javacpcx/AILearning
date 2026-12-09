import { Pause, Play, StepForward } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type CorpusKey = 'classic' | 'ai'

const CORPORA: Record<CorpusKey, { label: string; words: string[] }> = {
  classic: {
    label: '經典教材：low lower lowest newer wider',
    words: ['low', 'low', 'lower', 'lowest', 'newer', 'newer', 'wider'],
  },
  ai: {
    label: 'AI 術語：train trainer trained transform',
    words: ['train', 'trainer', 'trained', 'transform', 'transformer', 'form'],
  },
}

interface BpeStep {
  step: number
  mergedPair: [string, string] | null
  newToken: string | null
  freq: number
  sequences: string[][]
  totalTokens: number
  vocabSize: number
}

function runBpe(words: string[], maxMerges: number): BpeStep[] {
  let seqs = words.map((w) => [...w.split(''), '</w>'])
  const initVocab = new Set<string>(seqs.flat())
  const history: BpeStep[] = [
    {
      step: 0,
      mergedPair: null,
      newToken: null,
      freq: 0,
      sequences: seqs.map((s) => [...s]),
      totalTokens: seqs.reduce((a, b) => a + b.length, 0),
      vocabSize: initVocab.size,
    },
  ]

  const vocab = new Set<string>(initVocab)

  for (let m = 1; m <= maxMerges; m++) {
    const counts = new Map<string, { pair: [string, string]; count: number }>()
    for (const seq of seqs) {
      for (let i = 0; i < seq.length - 1; i++) {
        const key = `${seq[i]}|||${seq[i + 1]}`
        const cur = counts.get(key)
        if (cur) cur.count++
        else counts.set(key, { pair: [seq[i], seq[i + 1]], count: 1 })
      }
    }

    let best: { pair: [string, string]; count: number } | null = null
    for (const entry of counts.values()) {
      if (entry.count >= 2 && (!best || entry.count > best.count)) {
        best = entry
      }
    }
    if (!best) break

    const [a, b] = best.pair
    const merged = a + b
    vocab.add(merged)

    seqs = seqs.map((seq) => {
      const next: string[] = []
      let i = 0
      while (i < seq.length) {
        if (i < seq.length - 1 && seq[i] === a && seq[i + 1] === b) {
          next.push(merged)
          i += 2
        } else {
          next.push(seq[i])
          i += 1
        }
      }
      return next
    })

    history.push({
      step: m,
      mergedPair: [a, b],
      newToken: merged,
      freq: best.count,
      sequences: seqs.map((s) => [...s]),
      totalTokens: seqs.reduce((acc, s) => acc + s.length, 0),
      vocabSize: vocab.size,
    })
  }
  return history
}

const TOKEN_PALETTE = ['#0f766e', '#3b5bdb', '#d97706', '#7c3aed', '#d94848', '#0284c7']

export function BpeTokenLab() {
  const [corpusKey, setCorpusKey] = useState<CorpusKey>('classic')
  const [stepIdx, setStepIdx] = useState(0)
  const [playing, setPlaying] = useState(false)

  const history = useMemo(() => runBpe(CORPORA[corpusKey].words, 10), [corpusKey])
  const maxStep = history.length - 1
  const current = history[Math.min(stepIdx, maxStep)]
  const initialTokens = history[0].totalTokens

  const isPlaying = playing && stepIdx < maxStep

  useEffect(() => {
    if (!isPlaying) return
    const t = window.setInterval(() => {
      setStepIdx((s) => (s < maxStep ? s + 1 : s))
    }, 950)
    return () => window.clearInterval(t)
  }, [isPlaying, maxStep])

  const uniqueRows = useMemo(() => {
    const seen = new Set<string>()
    const rows: Array<{ word: string; tokens: string[] }> = []
    CORPORA[corpusKey].words.forEach((w, idx) => {
      if (seen.has(w)) return
      seen.add(w)
      rows.push({ word: w, tokens: current.sequences[idx] ?? [] })
    })
    return rows
  }, [corpusKey, current])

  return (
    <SvgExportFrame
      title={`BPE 子詞分詞器逐步合併模擬（第 ${current.step} / ${maxStep} 輪合併）`}
      subtitle="每輪尋找全語料頻率最高的相鄰符號對合併為新子詞 Token（金框高亮新誕生子詞），顯著壓縮序列長度"
      filename={`7.1-bpe-step${current.step}.svg`}
      onReset={() => {
        setPlaying(false)
        setStepIdx(0)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= maxStep) {
                setStepIdx(0)
                setPlaying(true)
              } else {
                setPlaying((p) => !p)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? '暫停' : '播放合併'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setStepIdx((s) => (s < maxStep ? s + 1 : 0))
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-teal-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            合併一次
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">訓練語料：</span>
            {(Object.keys(CORPORA) as CorpusKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setCorpusKey(k)
                  setStepIdx(0)
                  setPlaying(false)
                }}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  corpusKey === k ? 'bg-teal-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                {CORPORA[k].label}
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">BPE 合併輪數 Merge Step</span>
              <strong className="text-teal-600 dark:text-teal-400">
                {current.mergedPair
                  ? `Step ${current.step}：合併 "${current.mergedPair[0]}" + "${current.mergedPair[1]}" → "${current.newToken}"（出現 ${current.freq} 次）`
                  : 'Step 0：初始字元切分'}
              </strong>
            </div>
            <input
              type="range"
              min={0}
              max={maxStep}
              step={1}
              value={stepIdx}
              onChange={(e) => {
                setPlaying(false)
                setStepIdx(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">語料總 Token 數</div>
              <div className="text-sm font-bold font-mono-code text-teal-600 dark:text-teal-400">
                {current.totalTokens} <span className="text-[10px] text-slate-500">(原 {initialTokens})</span>
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">序列壓縮率</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {((1 - current.totalTokens / initialTokens) * 100).toFixed(1)}% ↓
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">當前詞彙表大小 |V|</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {current.vocabSize} 個子詞
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 315" className="w-full h-auto select-none">
          {/* Header Banner */}
          <rect x="20" y="14" width="600" height="36" rx="8" fill="rgba(15,118,110,0.1)" stroke="#0f766e" strokeOpacity="0.4" />
          <text x="320" y="37" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f766e" className="mono">
            {current.mergedPair
              ? `本輪最高頻配對：("${current.mergedPair[0]}", "${current.mergedPair[1]}") × ${current.freq} 次  ⟹  合併成新 Token [${current.newToken}]`
              : '初始狀態：每個字元各自為獨立 Token，按「播放合併」開始 BPE 壓縮！'}
          </text>

          {/* Word Tokenization Rows */}
          {uniqueRows.map((row, rIdx) => {
            const y = 72 + rIdx * 46
            let curX = 128
            return (
              <g key={row.word}>
                <text x="114" y={y + 19} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--text-primary)" className="mono">
                  {row.word}
                </text>
                <text x="120" y={y + 19} fontSize="11" fill="var(--text-secondary)">→</text>
                {row.tokens.map((tok, ti) => {
                  const isNew = tok === current.newToken
                  const w = Math.max(30, tok.length * 10 + 18)
                  const col = isNew ? '#d97706' : TOKEN_PALETTE[(tok.charCodeAt(0) + tok.length) % TOKEN_PALETTE.length]
                  const x = curX
                  curX += w + 8
                  return (
                    <g key={`${rIdx}-${ti}`}>
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height="28"
                        rx="6"
                        fill={isNew ? 'rgba(217,119,6,0.22)' : `${col}1c`}
                        stroke={col}
                        strokeWidth={isNew ? 2.4 : 1.3}
                      />
                      <text
                        x={x + w / 2}
                        y={y + 18}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill={isNew ? '#b45309' : 'var(--text-primary)'}
                        className="mono"
                      >
                        {tok}
                      </text>
                    </g>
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
