import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

const ROWS = 4
const COLS = 5
const ACTIONS = [
  { dr: -1, dc: 0, arrow: '↑', left: 2, right: 3 }, // 0: Up
  { dr: 1, dc: 0, arrow: '↓', left: 3, right: 2 }, // 1: Down
  { dr: 0, dc: -1, arrow: '←', left: 1, right: 0 }, // 2: Left
  { dr: 0, dc: 1, arrow: '→', left: 0, right: 1 }, // 3: Right
]

const GOAL = { r: 0, c: 4 }
const HAZARD = { r: 1, c: 4 }
const START = { r: 3, c: 0 }

function makeZeroGrid() {
  return Array.from({ length: ROWS }, () => new Array<number>(COLS).fill(0))
}

function makeDefaultWalls() {
  const w = Array.from({ length: ROWS }, () => new Array<boolean>(COLS).fill(false))
  w[1][1] = true
  w[2][1] = true
  w[2][3] = true
  return w
}

export function MdpBellmanLab() {
  const [walls, setWalls] = useState<boolean[][]>(makeDefaultWalls)
  const [gamma, setGamma] = useState(0.9)
  const [slip, setSlip] = useState(0.1) // probability to slip left OR right each
  const [values, setValues] = useState<number[][]>(makeZeroGrid)
  const [iter, setIter] = useState(0)
  const [maxDelta, setMaxDelta] = useState(1)
  const [running, setRunning] = useState(false)

  const stepMove = useCallback(
    (r: number, c: number, actIdx: number) => {
      const nr = r + ACTIONS[actIdx].dr
      const nc = c + ACTIONS[actIdx].dc
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || walls[nr][nc]) {
        return { r, c }
      }
      return { r: nr, c: nc }
    },
    [walls],
  )

  const evalAction = useCallback(
    (r: number, c: number, a: number, V: number[][]) => {
      const mainP = 1 - 2 * slip
      const outcomes: Array<[number, number]> = [
        [a, mainP],
        [ACTIONS[a].left, slip],
        [ACTIONS[a].right, slip],
      ]
      let q = 0
      for (const [act, prob] of outcomes) {
        if (prob <= 0) continue
        const nxt = stepMove(r, c, act)
        let rew = -0.2
        let fut = V[nxt.r][nxt.c]
        if (nxt.r === GOAL.r && nxt.c === GOAL.c) {
          rew = 10
          fut = 0
        } else if (nxt.r === HAZARD.r && nxt.c === HAZARD.c) {
          rew = -10
          fut = 0
        }
        q += prob * (rew + gamma * fut)
      }
      return q
    },
    [gamma, slip, stepMove],
  )

  const doBellmanStep = useCallback(() => {
    setValues((prevV) => {
      let delta = 0
      const nextV = prevV.map((row, r) =>
        row.map((oldVal, c) => {
          if (walls[r][c]) return 0
          if (r === GOAL.r && c === GOAL.c) return 10
          if (r === HAZARD.r && c === HAZARD.c) return -10
          let best = -Infinity
          for (let a = 0; a < 4; a++) {
            const q = evalAction(r, c, a, prevV)
            if (q > best) best = q
          }
          delta = Math.max(delta, Math.abs(best - oldVal))
          return best
        }),
      )
      setMaxDelta(delta)
      setIter((k) => k + 1)
      return nextV
    })
  }, [walls, evalAction])

  const isRunning = running && maxDelta > 0.005 && iter < 45

  useEffect(() => {
    if (!isRunning) return
    const t = window.setInterval(doBellmanStep, 280)
    return () => window.clearInterval(t)
  }, [isRunning, doBellmanStep])

  const resetValues = (nextWalls = walls) => {
    setRunning(false)
    setWalls(nextWalls)
    setValues(makeZeroGrid())
    setIter(0)
    setMaxDelta(1)
  }

  const toggleWall = (r: number, c: number) => {
    if ((r === GOAL.r && c === GOAL.c) || (r === HAZARD.r && c === HAZARD.c) || (r === START.r && c === START.c)) {
      return
    }
    const next = walls.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? !v : v)))
    resetValues(next)
  }

  // Extract greedy optimal policy arrows
  const bestArrows = values.map((row, r) =>
    row.map((_, c) => {
      if (walls[r][c] || (r === GOAL.r && c === GOAL.c) || (r === HAZARD.r && c === HAZARD.c)) return ''
      if (iter === 0) return '·'
      let bestA = 0
      let bestQ = -Infinity
      for (let a = 0; a < 4; a++) {
        const q = evalAction(r, c, a, values)
        if (q > bestQ) {
          bestQ = q
          bestA = a
        }
      }
      return ACTIONS[bestA].arrow
    }),
  )

  return (
    <SvgExportFrame
      title="MDP 貝爾曼價值迭代模擬（點擊空白格可自由架設／移除牆壁！）"
      subtitle="按「價值迭代」看終點 +10 的價值波紋倒推擴散至全場；調高「隨機打滑機率」看策略自動避開 -10 陷阱"
      filename={`8.1-mdp-bellman-iter${iter}.svg`}
      onReset={() => {
        setGamma(0.9)
        setSlip(0.1)
        resetValues(makeDefaultWalls())
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (maxDelta <= 0.005 || iter >= 45) {
                resetValues()
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停' : '自動價值迭代'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              doBellmanStep()
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            單步備份
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">折扣因子 γ（越大越重視遠期獎勵）</span>
                <strong className="text-amber-600 dark:text-amber-400">γ = {gamma.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.5}
                max={0.98}
                step={0.02}
                value={gamma}
                onChange={(e) => {
                  setGamma(Number(e.target.value))
                  resetValues()
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">環境打滑雜訊 p_slip（左／右各偏滑機率）</span>
                <strong className="text-rose-600 dark:text-rose-400">{(slip * 100).toFixed(0)}%（主方向 {((1 - 2 * slip) * 100).toFixed(0)}%）</strong>
              </div>
              <input
                type="range"
                min={0}
                max={0.25}
                step={0.05}
                value={slip}
                onChange={(e) => {
                  setSlip(Number(e.target.value))
                  resetValues()
                }}
                className="w-full"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">貝爾曼迭代輪數</div>
              <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                k = {iter} {maxDelta <= 0.005 && iter > 0 ? '✓ 收斂' : ''}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">起點狀態價值 V(S)</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {values[START.r][START.c].toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">最大收斂誤差 Δ</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {maxDelta.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 600 325" className="w-full h-auto select-none">
          {values.map((row, r) =>
            row.map((val, c) => {
              const x = 62 + c * 96
              const y = 20 + r * 72
              const isWall = walls[r][c]
              const isGoal = r === GOAL.r && c === GOAL.c
              const isHazard = r === HAZARD.r && c === HAZARD.c
              const isStart = r === START.r && c === START.c

              let fill = 'var(--bg-surface)'
              if (isWall) fill = '#334155'
              else if (isGoal) fill = 'rgba(25,148,107,0.34)'
              else if (isHazard) fill = 'rgba(217,72,72,0.34)'
              else if (val > 0) fill = `rgba(25,148,107,${Math.min(0.45, 0.06 + (val / 10) * 0.42).toFixed(2)})`
              else if (val < 0) fill = `rgba(217,72,72,${Math.min(0.38, 0.06 + (Math.abs(val) / 10) * 0.35).toFixed(2)})`

              return (
                <g
                  key={`${r}-${c}`}
                  className={isGoal || isHazard || isStart ? '' : 'cursor-pointer'}
                  onClick={() => toggleWall(r, c)}
                >
                  <rect
                    x={x}
                    y={y}
                    width="88"
                    height="64"
                    rx="9"
                    fill={fill}
                    stroke={isGoal ? '#19946b' : isHazard ? '#d94848' : isStart ? '#3b5bdb' : 'var(--border-subtle)'}
                    strokeWidth={isGoal || isHazard || isStart ? 2.4 : 1.4}
                  />
                  {isWall ? (
                    <text x={x + 44} y={y + 37} textAnchor="middle" fontSize="12" fontWeight="700" fill="#cbd5e1">
                      牆壁 ■
                    </text>
                  ) : isGoal ? (
                    <>
                      <text x={x + 44} y={y + 27} textAnchor="middle" fontSize="11" fontWeight="700" fill="#19946b">目標 Goal</text>
                      <text x={x + 44} y={y + 48} textAnchor="middle" fontSize="14" fontWeight="700" fill="#19946b" className="mono">+10.0</text>
                    </>
                  ) : isHazard ? (
                    <>
                      <text x={x + 44} y={y + 27} textAnchor="middle" fontSize="11" fontWeight="700" fill="#d94848">陷阱 Pit</text>
                      <text x={x + 44} y={y + 48} textAnchor="middle" fontSize="14" fontWeight="700" fill="#d94848" className="mono">-10.0</text>
                    </>
                  ) : (
                    <>
                      {isStart && (
                        <text x={x + 8} y={y + 15} fontSize="9" fontWeight="700" fill="#3b5bdb" className="mono">START</text>
                      )}
                      <text x={x + 44} y={y + 31} textAnchor="middle" fontSize="19" fontWeight="700" fill="var(--text-primary)">
                        {bestArrows[r][c]}
                      </text>
                      <text x={x + 44} y={y + 53} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-secondary)" className="mono">
                        V={val.toFixed(2)}
                      </text>
                    </>
                  )}
                </g>
              )
            }),
          )}
        </svg>
      )}
    </SvgExportFrame>
  )
}
