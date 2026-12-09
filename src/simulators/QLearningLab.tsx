import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

const ROWS = 4
const COLS = 7
const START = { r: 3, c: 0 }
const GOAL = { r: 3, c: 6 }
const DIRS = [
  { dr: -1, dc: 0, sym: '↑' },
  { dr: 1, dc: 0, sym: '↓' },
  { dr: 0, dc: -1, sym: '←' },
  { dr: 0, dc: 1, sym: '→' },
]

const isCliff = (r: number, c: number) => r === 3 && c >= 1 && c <= 5

function envStep(r: number, c: number, a: number) {
  const nr = Math.max(0, Math.min(ROWS - 1, r + DIRS[a].dr))
  const nc = Math.max(0, Math.min(COLS - 1, c + DIRS[a].dc))
  if (isCliff(nr, nc)) return { r: START.r, c: START.c, reward: -100, done: false, fell: true }
  if (nr === GOAL.r && nc === GOAL.c) return { r: nr, c: nc, reward: 0, done: true, fell: false }
  return { r: nr, c: nc, reward: -1, done: false, fell: false }
}

function makeEmptyQ(): number[][][] {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => [0, 0, 0, 0]))
}

function epsGreedy(qRow: number[], eps: number): number {
  if (Math.random() < eps) return Math.floor(Math.random() * 4)
  let best = 0
  for (let a = 1; a < 4; a++) if (qRow[a] > qRow[best]) best = a
  return best
}

function traceGreedy(Q: number[][][]) {
  const path = [{ ...START }]
  let r = START.r
  let c = START.c
  const seen = new Set<string>(['3,0'])
  for (let s = 0; s < 24; s++) {
    let best = 0
    for (let a = 1; a < 4; a++) if (Q[r][c][a] > Q[r][c][best]) best = a
    const nxt = envStep(r, c, best)
    if (nxt.fell) break
    path.push({ r: nxt.r, c: nxt.c })
    if (nxt.done) break
    const k = `${nxt.r},${nxt.c}`
    if (seen.has(k)) break
    seen.add(k)
    r = nxt.r
    c = nxt.c
  }
  return path
}

interface DualState {
  qLearn: number[][][]
  sarsa: number[][][]
  episodes: number
  qAvgRet: number
  sAvgRet: number
  qFalls: number
  sFalls: number
}

function makeInitDual(): DualState {
  return {
    qLearn: makeEmptyQ(),
    sarsa: makeEmptyQ(),
    episodes: 0,
    qAvgRet: 0,
    sAvgRet: 0,
    qFalls: 0,
    sFalls: 0,
  }
}

function qTriColor(val: number): string {
  if (val < -25) return 'rgba(217,72,72,0.5)'
  if (val < -8) return 'rgba(217,119,6,0.22)'
  if (val < -1) return 'rgba(59,91,219,0.22)'
  return 'rgba(25,148,107,0.34)'
}

export function QLearningLab() {
  const [eps, setEps] = useState(0.15)
  const [showSarsaOverlay, setShowSarsaOverlay] = useState(true)
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null)
  const [st, setSt] = useState<DualState>(makeInitDual)
  const [running, setRunning] = useState(false)

  const trainBoth = useCallback(
    (numEp: number) => {
      setSt((prev) => {
        const QL = prev.qLearn.map((row) => row.map((a) => [...a]))
        const SA = prev.sarsa.map((row) => row.map((a) => [...a]))
        let qFalls = prev.qFalls
        let sFalls = prev.sFalls
        let qSum = 0
        let sSum = 0
        const alpha = 0.28
        const gamma = 0.98

        for (let ep = 0; ep < numEp; ep++) {
          // 1) Off-Policy Q-Learning episode
          let r = START.r
          let c = START.c
          let ret = 0
          for (let step = 0; step < 120; step++) {
            const a = epsGreedy(QL[r][c], eps)
            const nxt = envStep(r, c, a)
            if (nxt.fell) qFalls++
            ret += nxt.reward
            const maxNext = Math.max(...QL[nxt.r][nxt.c])
            const target = nxt.done ? nxt.reward : nxt.reward + gamma * maxNext
            QL[r][c][a] += alpha * (target - QL[r][c][a])
            r = nxt.r
            c = nxt.c
            if (nxt.done) break
          }
          qSum += ret

          // 2) On-Policy SARSA episode for side-by-side comparison
          r = START.r
          c = START.c
          let a = epsGreedy(SA[r][c], eps)
          ret = 0
          for (let step = 0; step < 120; step++) {
            const nxt = envStep(r, c, a)
            if (nxt.fell) sFalls++
            ret += nxt.reward
            const aNxt = epsGreedy(SA[nxt.r][nxt.c], eps)
            const target = nxt.done ? nxt.reward : nxt.reward + gamma * SA[nxt.r][nxt.c][aNxt]
            SA[r][c][a] += alpha * (target - SA[r][c][a])
            r = nxt.r
            c = nxt.c
            a = aNxt
            if (nxt.done) break
          }
          sSum += ret
        }

        return {
          qLearn: QL,
          sarsa: SA,
          episodes: prev.episodes + numEp,
          qAvgRet: qSum / numEp,
          sAvgRet: sSum / numEp,
          qFalls,
          sFalls,
        }
      })
    },
    [eps],
  )

  const isRunning = running && st.episodes < 600

  useEffect(() => {
    if (!isRunning) return
    const t = window.setInterval(() => trainBoth(20), 110)
    return () => window.clearInterval(t)
  }, [isRunning, trainBoth])

  const qPath = useMemo(() => (st.episodes > 0 ? traceGreedy(st.qLearn) : []), [st.qLearn, st.episodes])
  const sPath = useMemo(() => (st.episodes > 0 ? traceGreedy(st.sarsa) : []), [st.sarsa, st.episodes])

  const cellW = 78
  const cellH = 62
  const ox = 46
  const oy = 32

  const inspectedQ = hoveredCell ? st.qLearn[hoveredCell.r][hoveredCell.c] : null

  return (
    <SvgExportFrame
      title="Q-Learning（Off-Policy）四向 Q 值三角圖 × SARSA 懸崖對決"
      subtitle="藍線 = Q-Learning 緊貼懸崖邊緣的最短捷徑；綠虛線 = SARSA 安全繞道。懸停任一格檢視四方向 Q(s,a)！"
      filename={`8.3-q-learning-vs-sarsa-ep${st.episodes}.svg`}
      onReset={() => {
        setRunning(false)
        setSt(makeInitDual())
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (st.episodes >= 600) {
                setSt(makeInitDual())
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停對決' : '同步訓練對決'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              trainBoth(30)
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            +30 回合
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="flex items-center gap-2 font-mono-code">
              <span className="text-[var(--text-secondary)]">探索率 ε:</span>
              <input
                type="range"
                min={0.05}
                max={0.25}
                step={0.02}
                value={eps}
                onChange={(e) => {
                  setEps(Number(e.target.value))
                  setRunning(false)
                  setSt(makeInitDual())
                }}
              />
              <strong className="text-indigo-600">{(eps * 100).toFixed(0)}%</strong>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-primary)] font-medium">
              <input type="checkbox" checked={showSarsaOverlay} onChange={(e) => setShowSarsaOverlay(e.target.checked)} />
              疊加顯示 SARSA 安全路徑（綠虛線）
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-indigo-500/30 p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">Q-Learning 線上回報 / 墜崖</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {st.episodes > 0 ? `${st.qAvgRet.toFixed(1)} / ${st.qFalls}次` : '尚未訓練'}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-emerald-500/30 p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">SARSA 線上回報 / 墜崖</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {st.episodes > 0 ? `${st.sAvgRet.toFixed(1)} / ${st.sFalls}次` : '尚未訓練'}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">懸停格四向 Q(s,a)</div>
              <div className="text-[11px] font-bold font-mono-code text-amber-600 dark:text-amber-400 mt-0.5">
                {inspectedQ
                  ? `↑${inspectedQ[0].toFixed(1)} ↓${inspectedQ[1].toFixed(1)} ←${inspectedQ[2].toFixed(1)} →${inspectedQ[3].toFixed(1)}`
                  : '游標移至迷宮格檢視'}
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 305" className="w-full h-auto select-none">
          <text x={ox} y="20" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            每格分割四向三角呈現 Q(s,a) 強度（Ep {st.episodes}｜藍=Q-Learning 最短 ｜ 綠虛=SARSA 安全）
          </text>

          {Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => {
              const x = ox + c * cellW
              const y = oy + r * cellH
              const cx = x + cellW / 2
              const cy = y + cellH / 2
              const cliff = isCliff(r, c)
              const start = r === START.r && c === START.c
              const goal = r === GOAL.r && c === GOAL.c
              const qs = st.qLearn[r][c]
              let bestA = 0
              for (let a = 1; a < 4; a++) if (qs[a] > qs[bestA]) bestA = a

              if (cliff || goal) {
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={x + 1.5}
                      y={y + 1.5}
                      width={cellW - 3}
                      height={cellH - 3}
                      rx="6"
                      fill={cliff ? 'rgba(217,72,72,0.34)' : 'rgba(25,148,107,0.32)'}
                      stroke={cliff ? '#d94848' : '#19946b'}
                      strokeWidth="2"
                    />
                    <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={cliff ? '#d94848' : '#19946b'}>
                      {cliff ? '懸崖 -100' : 'Goal 🏁'}
                    </text>
                  </g>
                )
              }

              const pad = 2
              const x0 = x + pad
              const y0 = y + pad
              const x1 = x + cellW - pad
              const y1 = y + cellH - pad

              return (
                <g
                  key={`${r}-${c}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredCell({ r, c })}
                  onMouseLeave={() => setHoveredCell(null)}
                >
                  {/* 4 directional Q-value triangles (Up, Down, Left, Right) */}
                  {st.episodes > 0 ? (
                    <>
                      <polygon points={`${x0},${y0} ${x1},${y0} ${cx},${cy}`} fill={qTriColor(qs[0])} stroke="var(--border-subtle)" strokeWidth="0.6" />
                      <polygon points={`${x0},${y1} ${x1},${y1} ${cx},${cy}`} fill={qTriColor(qs[1])} stroke="var(--border-subtle)" strokeWidth="0.6" />
                      <polygon points={`${x0},${y0} ${x0},${y1} ${cx},${cy}`} fill={qTriColor(qs[2])} stroke="var(--border-subtle)" strokeWidth="0.6" />
                      <polygon points={`${x1},${y0} ${x1},${y1} ${cx},${cy}`} fill={qTriColor(qs[3])} stroke="var(--border-subtle)" strokeWidth="0.6" />
                    </>
                  ) : (
                    <rect x={x0} y={y0} width={cellW - 4} height={cellH - 4} rx="4" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
                  )}
                  <rect
                    x={x0}
                    y={y0}
                    width={cellW - 4}
                    height={cellH - 4}
                    rx="4"
                    fill="none"
                    stroke={start ? '#3b5bdb' : 'var(--border-subtle)'}
                    strokeWidth={start ? 2.2 : 1}
                  />
                  {start && <text x={x0 + 5} y={y0 + 12} fontSize="8" fontWeight="700" fill="#3b5bdb" className="mono">START</text>}
                  <text x={cx} y={cy + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--text-primary)">
                    {st.episodes > 0 ? DIRS[bestA].sym : '·'}
                  </text>
                </g>
              )
            }),
          )}

          {/* Optional SARSA Safe Route Overlay (Emerald Dashed) */}
          {showSarsaOverlay && sPath.length > 1 && (
            <polyline
              points={sPath.map((p) => `${ox + p.c * cellW + cellW / 2},${oy + p.r * cellH + cellH / 2 - 4}`).join(' ')}
              fill="none"
              stroke="#19946b"
              strokeWidth="3.2"
              strokeDasharray="6 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Q-Learning Optimal Cliff-Edge Route (Bold Indigo) */}
          {qPath.length > 1 && (
            <polyline
              points={qPath.map((p) => `${ox + p.c * cellW + cellW / 2},${oy + p.r * cellH + cellH / 2 + 4}`).join(' ')}
              fill="none"
              stroke="#3b5bdb"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.88"
            />
          )}
        </svg>
      )}
    </SvgExportFrame>
  )
}
