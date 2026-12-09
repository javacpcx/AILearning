import { Pause, Play, StepForward } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type PatternKey = 'digit1' | 'cross' | 'box' | 'diag'
type FilterKey = 'vertEdge' | 'horizEdge' | 'sharpen' | 'diagEdge'

const PATTERNS: Record<PatternKey, number[][]> = {
  // Exact classic "1" shape inspired by Figure 3 CNN panel
  digit1: [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
  ],
  cross: [
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [1, 1, 1, 1, 1],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
  ],
  box: [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1],
  ],
  diag: [
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ],
}

const FILTERS: Record<FilterKey, { label: string; kernel: number[][] }> = {
  vertEdge: {
    label: '垂直邊緣 [1,0,-1]（附圖三）',
    kernel: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
  },
  horizEdge: {
    label: '水平邊緣',
    kernel: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
  },
  diagEdge: {
    label: '斜線偵測',
    kernel: [
      [1, 0, -1],
      [0, 1, 0],
      [-1, 0, 1],
    ],
  },
  sharpen: {
    label: '中心增強',
    kernel: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
  },
}

export function CnnLab() {
  const [grid, setGrid] = useState<number[][]>(PATTERNS.digit1)
  const [filterKey, setFilterKey] = useState<FilterKey>('vertEdge')
  const [pos, setPos] = useState(0) // 0..8 -> (row 0..2, col 0..2)
  const [playing, setPlaying] = useState(false)

  const kernel = FILTERS[filterKey].kernel

  useEffect(() => {
    if (!playing) return
    const t = window.setInterval(() => {
      setPos((p) => (p + 1) % 9)
    }, 850)
    return () => window.clearInterval(t)
  }, [playing])

  const featureMap = useMemo(() => {
    const raw: number[][] = []
    const relu: number[][] = []
    for (let r = 0; r < 3; r++) {
      const rRow: number[] = []
      const aRow: number[] = []
      for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += grid[r + kr][c + kc] * kernel[kr][kc]
          }
        }
        rRow.push(sum)
        aRow.push(Math.max(0, sum))
      }
      raw.push(rRow)
      relu.push(aRow)
    }
    return { raw, relu }
  }, [grid, kernel])

  const curR = Math.floor(pos / 3)
  const curC = pos % 3
  const curRaw = featureMap.raw[curR][curC]
  const curRelu = featureMap.relu[curR][curC]

  const togglePixel = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? (v ? 0 : 1) : v)) : row)),
    )
  }

  return (
    <SvgExportFrame
      title="卷積神經網路（CNN）滑動濾波器模擬（可點擊左側 5×5 像素格手繪圖案！）"
      subtitle="完整還原附圖三風格：3×3 共享權重濾波器（Stride=1）逐格掃描感受野，經 ReLU 產生右側 3×3 特徵圖"
      filename={`6.1-cnn-${filterKey}.svg`}
      onReset={() => {
        setPlaying(false)
        setGrid(PATTERNS.digit1)
        setFilterKey('vertEdge')
        setPos(0)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-fuchsia-600 text-white hover:bg-fuchsia-700 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? '暫停掃描' : '自動滑動'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setPos((p) => (p + 1) % 9)
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-fuchsia-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            下一格
          </button>
        </div>
      }
      footer={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">輸入圖樣：</span>
              {(
                [
                  ['digit1', '數字 1（附圖三）'],
                  ['cross', '十字 +'],
                  ['box', '方框 □'],
                  ['diag', '斜線 \\'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGrid(PATTERNS[k])}
                  className="px-2 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-fuchsia-500 cursor-pointer"
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">濾波器：</span>
              {(Object.keys(FILTERS) as FilterKey[]).map((fk) => (
                <button
                  key={fk}
                  type="button"
                  onClick={() => setFilterKey(fk)}
                  className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                    filterKey === fk
                      ? 'bg-fuchsia-600 text-white'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {FILTERS[fk].label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`\text{位置 }(${curR},${curC}):\;\sum_{m,n} I[${curR}+m,${curC}+n]\cdot K[m,n] = ${curRaw} \;\xrightarrow{\;\text{ReLU}\;}\; \max(0, ${curRaw}) = \mathbf{${curRelu}}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 300" className="w-full h-auto select-none">
          {/* Section Headers */}
          <text x="122" y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
            Input 5 × 5（點擊像素切換）
          </text>
          <text x="334" y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
            Shared Filter 3 × 3
          </text>
          <text x="534" y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#c026d3">
            Feature Map 3 × 3（ReLU）
          </text>

          {/* 5x5 Input Pixel Grid */}
          {grid.map((row, r) =>
            row.map((val, c) => {
              const inWin = r >= curR && r < curR + 3 && c >= curC && c < curC + 3
              return (
                <g key={`in-${r}-${c}`} className="cursor-pointer" onClick={() => togglePixel(r, c)}>
                  <rect
                    x={28 + c * 38}
                    y={52 + r * 38}
                    width="34"
                    height="34"
                    rx="5"
                    fill={val ? '#6384ff' : 'var(--bg-surface)'}
                    fillOpacity={val ? (inWin ? 0.95 : 0.72) : 1}
                    stroke={inWin ? '#0f172a' : 'var(--border-subtle)'}
                    strokeWidth={inWin ? 1.6 : 1.1}
                  />
                  <text
                    x={45 + c * 38}
                    y={73 + r * 38}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill={val ? '#ffffff' : 'var(--text-secondary)'}
                    className="mono"
                  >
                    {val}
                  </text>
                </g>
              )
            }),
          )}

          {/* Sliding 3x3 Receptive Field Frame */}
          <rect
            x={25 + curC * 38}
            y={49 + curR * 38}
            width="116"
            height="116"
            rx="6"
            fill="none"
            stroke="#c026d3"
            strokeWidth="2.8"
            pointerEvents="none"
          />

          {/* Multiply operator */}
          <text x="248" y="150" textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--text-secondary)">
            ∗
          </text>

          {/* 3x3 Shared Filter Matrix */}
          {kernel.map((row, r) =>
            row.map((val, c) => (
              <g key={`k-${r}-${c}`}>
                <rect
                  x={276 + c * 40}
                  y={84 + r * 40}
                  width="36"
                  height="36"
                  rx="6"
                  fill={val > 0 ? 'rgba(25,148,107,0.18)' : val < 0 ? 'rgba(217,72,72,0.18)' : 'var(--bg-surface)'}
                  stroke={val > 0 ? '#19946b' : val < 0 ? '#d94848' : 'var(--border-subtle)'}
                  strokeWidth="1.5"
                />
                <text
                  x={294 + c * 40}
                  y={107 + r * 40}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="var(--text-primary)"
                  className="mono"
                >
                  {val}
                </text>
              </g>
            )),
          )}
          <text x="334" y="226" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-secondary)">
            ReLU · Stride 1
          </text>
          <text x="334" y="244" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
            Same weights at every position
          </text>

          {/* Arrow -> Feature Map */}
          <line x1="408" y1="142" x2="450" y2="142" stroke="#c026d3" strokeWidth="2.4" />
          <polygon points="456,142 446,136 446,148" fill="#c026d3" />

          {/* 3x3 Output Feature Map (clickable to jump window!) */}
          {featureMap.relu.map((row, r) =>
            row.map((val, c) => {
              const active = r === curR && c === curC
              const intensity = Math.min(0.85, val * 0.28)
              return (
                <g
                  key={`out-${r}-${c}`}
                  className="cursor-pointer"
                  onClick={() => {
                    setPlaying(false)
                    setPos(r * 3 + c)
                  }}
                >
                  <rect
                    x={468 + c * 46}
                    y={76 + r * 46}
                    width="42"
                    height="42"
                    rx="7"
                    fill={val > 0 ? `rgba(192,38,211,${(0.14 + intensity).toFixed(2)})` : 'var(--bg-surface)'}
                    stroke={active ? '#0f172a' : '#c026d3'}
                    strokeWidth={active ? 2.8 : 1.3}
                  />
                  <text
                    x={489 + c * 46}
                    y={101 + r * 46}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={val >= 2 ? '#ffffff' : 'var(--text-primary)'}
                    className="mono"
                  >
                    {val}
                  </text>
                </g>
              )
            }),
          )}
          <text x="534" y="236" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
            點擊任一輸出格跳至對應感受野
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
