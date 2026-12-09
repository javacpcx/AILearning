import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

// Classic Sutton & Barto 4x7 Cliff Walking environment
const ROWS = 4
const COLS = 7
const START = { r: 3, c: 0 }
const GOAL = { r: 3, c: 6 }
const DIRS = [
  { dr: -1, dc: 0, sym: '↑' }, // 0
  { dr: 1, dc: 0, sym: '↓' }, // 1
  { dr: 0, dc: -1, sym: '←' }, // 2
  { dr: 0, dc: 1, sym: '→' }, // 3
]

const isCliff = (r: number, c: number) => r === 3 && c >= 1 && c <= 5

function envStep(r: number, c: number, a: number) {
  const nr = Math.max(0, Math.min(ROWS - 1, r + DIRS[a].dr))
  const nc = Math.max(0, Math.min(COLS - 1, c + DIRS[a].dc))
  if (isCliff(nr, nc)) {
    return { r: START.r, c: START.c, reward: -100, done: false, fell: true }
  }
  if (nr === GOAL.r && nc === GOAL.c) {
    return { r: nr, c: nc, reward: 0, done: true, fell: false }
  }
  return { r: nr, c: nc, reward: -1, done: false, fell: false }
}

function makeEmptyQ(): number[][][] {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => [0, 0, 0, 0]),
  )
}

function chooseEpsGreedy(qRow: number[], eps: number): number {
  if (Math.random() < eps) return Math.floor(Math.random() * 4)
  let best = 0
  for (let a = 1; a < 4; a++) {
    if (qRow[a] > qRow[best]) best = a
  }
  return best
}

function traceGreedyPath(Q: number[][][]): Array<{ r: number; c: number }> {
  const path = [{ ...START }]
  let r = START.r
  let c = START.c
  const visited = new Set<string>(['3,0'])
  for (let step = 0; step < 24; step++) {
    let bestA = 0
    for (let a = 1; a < 4; a++) {
      if (Q[r][c][a] > Q[r][c][bestA]) bestA = a
    }
    const nxt = envStep(r, c, bestA)
    if (nxt.fell) break
    path.push({ r: nxt.r, c: nxt.c })
    if (nxt.done) break
    const key = `${nxt.r},${nxt.c}`
    if (visited.has(key)) break
    visited.add(key)
    r = nxt.r
    c = nxt.c
  }
  return path
}

interface SarsaState {
  Q: number[][][]
  episodes: number
  lastReturn: number
  avgRecentReturn: number
  cliffFalls: number
}

function makeInitSarsa(): SarsaState {
  return { Q: makeEmptyQ(), episodes: 0, lastReturn: 0, avgRecentReturn: 0, cliffFalls: 0 }
}

export function SarsaLab() {
  const [eps, setEps] = useState(0.16)
  const [alpha, setAlpha] = useState(0.25)
  const [st, setSt] = useState<SarsaState>(makeInitSarsa)
  const [running, setRunning] = useState(false)

  const trainBatch = useCallback(
    (numEpisodes: number) => {
      setSt((prev) => {
        const Q = prev.Q.map((row) => row.map((acts) => [...acts]))
        let falls = prev.cliffFalls
        let sumRet = 0
        let lastRet = prev.lastReturn
        const gamma = 0.98

        for (let ep = 0; ep < numEpisodes; ep++) {
          let r = START.r
          let c = START.c
          let a = chooseEpsGreedy(Q[r][c], eps)
          let epRet = 0
          for (let step = 0; step < 120; step++) {
            const nxt = envStep(r, c, a)
            if (nxt.fell) falls++
            epRet += nxt.reward
            const aNext = chooseEpsGreedy(Q[nxt.r][nxt.c], eps)
            // On-Policy SARSA update: uses ACTUAL next action aNext!
            const target = nxt.done ? nxt.reward : nxt.reward + gamma * Q[nxt.r][nxt.c][aNext]
            Q[r][c][a] += alpha * (target - Q[r][c][a])
            r = nxt.r
            c = nxt.c
            a = aNext
            if (nxt.done) break
          }
          sumRet += epRet
          lastRet = epRet
        }

        return {
          Q,
          episodes: prev.episodes + numEpisodes,
          lastReturn: lastRet,
          avgRecentReturn: sumRet / numEpisodes,
          cliffFalls: falls,
        }
      })
    },
    [eps, alpha],
  )

  const isRunning = running && st.episodes < 600

  useEffect(() => {
    if (!isRunning) return
    const t = window.setInterval(() => trainBatch(15), 110)
    return () => window.clearInterval(t)
  }, [isRunning, trainBatch])

  const greedyPath = useMemo(() => (st.episodes > 0 ? traceGreedyPath(st.Q) : []), [st.Q, st.episodes])

  const cellW = 78
  const cellH = 62
  const ox = 46
  const oy = 32

  return (
    <SvgExportFrame
      title="SARSA（On-Policy）懸崖行走實驗：內化探索風險的「安全上方路線」"
      subtitle="按「自動訓練」觀察 SARSA 在 ε-greedy 探索下，如何為了防範失足跌落 -100 懸崖而學會繞走安全內側！"
      filename={`8.2-sarsa-cliff-ep${st.episodes}.svg`}
      onReset={() => {
        setRunning(false)
        setSt(makeInitSarsa())
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (st.episodes >= 600) {
                setSt(makeInitSarsa())
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停訓練' : '自動訓練 SARSA'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              trainBatch(25)
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            +25 回合
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">探索率 ε（越高越怕摔崖，越往上方安全區繞）</span>
                <strong className="text-amber-600 dark:text-amber-400">ε = {(eps * 100).toFixed(0)}%</strong>
              </div>
              <input
                type="range"
                min={0.04}
                max={0.3}
                step={0.02}
                value={eps}
                onChange={(e) => {
                  setEps(Number(e.target.value))
                  setRunning(false)
                  setSt(makeInitSarsa())
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">學習率 α（TD Error 更新步長）</span>
                <strong className="text-indigo-600 dark:text-indigo-400">α = {alpha.toFixed(2)}</strong>
              </div>
              <input type="range" min={0.05} max={0.5} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">已訓練回合 Episodes</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {st.episodes} / 600
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">近期批次平均回報</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {st.episodes > 0 ? st.avgRecentReturn.toFixed(1) : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">累計墜崖次數</div>
              <div className="text-sm font-bold font-mono-code text-rose-600 dark:text-rose-400">
                {st.cliffFalls} 次
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 305" className="w-full h-auto select-none">
          <text x={ox} y="20" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            4 × 7 懸崖迷宮（每格箭頭為學出之最佳動作，綠線為 SARSA 安全策略路徑）
          </text>

          {/* Grid Cells */}
          {Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => {
              const x = ox + c * cellW
              const y = oy + r * cellH
              const cliff = isCliff(r, c)
              const start = r === START.r && c === START.c
              const goal = r === GOAL.r && c === GOAL.c

              const qs = st.Q[r][c]
              let bestA = 0
              for (let a = 1; a < 4; a++) if (qs[a] > qs[bestA]) bestA = a
              const bestQ = qs[bestA]

              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={x + 2}
                    y={y + 2}
                    width={cellW - 4}
                    height={cellH - 4}
                    rx="7"
                    fill={
                      cliff
                        ? 'rgba(217,72,72,0.32)'
                        : goal
                          ? 'rgba(25,148,107,0.3)'
                          : start
                            ? 'rgba(59,91,219,0.18)'
                            : st.episodes > 0
                              ? `rgba(25,148,107,${Math.max(0.04, Math.min(0.28, (bestQ + 22) / 55)).toFixed(2)})`
                              : 'var(--bg-surface)'
                    }
                    stroke={cliff ? '#d94848' : goal ? '#19946b' : start ? '#3b5bdb' : 'var(--border-subtle)'}
                    strokeWidth={cliff || goal || start ? 2 : 1.1}
                  />
                  {cliff ? (
                    <>
                      <text x={x + cellW / 2} y={y + 28} textAnchor="middle" fontSize="10" fontWeight="700" fill="#d94848">懸崖</text>
                      <text x={x + cellW / 2} y={y + 46} textAnchor="middle" fontSize="11" fontWeight="700" fill="#d94848" className="mono">-100</text>
                    </>
                  ) : goal ? (
                    <text x={x + cellW / 2} y={y + 36} textAnchor="middle" fontSize="12" fontWeight="700" fill="#19946b">Goal 🏁</text>
                  ) : (
                    <>
                      {start && (
                        <text x={x + 8} y={y + 15} fontSize="8.5" fontWeight="700" fill="#3b5bdb" className="mono">START</text>
                      )}
                      <text x={x + cellW / 2} y={y + 30} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text-primary)">
                        {st.episodes > 0 ? DIRS[bestA].sym : '·'}
                      </text>
                      <text x={x + cellW / 2} y={y + 49} textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">
                        {st.episodes > 0 ? bestQ.toFixed(1) : '0.0'}
                      </text>
                    </>
                  )}
                </g>
              )
            }),
          )}

          {/* Learned SARSA Safe Path Overlay */}
          {greedyPath.length > 1 && (
            <polyline
              points={greedyPath
                .map((p) => `${ox + p.c * cellW + cellW / 2},${oy + p.r * cellH + cellH / 2}`)
                .join(' ')}
              fill="none"
              stroke="#19946b"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.82"
            />
          )}
        </svg>
      )}
    </SvgExportFrame>
  )
}
