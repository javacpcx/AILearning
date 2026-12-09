import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Sample {
  x: number
  y: number
  cls: 0 | 1
}

interface MiniNode {
  pred: 0 | 1
  feat?: 'x' | 'y'
  thresh?: number
  left?: MiniNode
  right?: MiniNode
}

// Deterministic PRNG for reproducible bootstrap forest
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DATA: Sample[] = (() => {
  const rng = mulberry32(42)
  const pts: Sample[] = []
  // Noisy two-moons dataset where single deep trees overfit noticeably
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * i) / 15
    pts.push({
      x: Math.cos(ang) * 1.45 - 0.55 + (rng() - 0.5) * 0.65,
      y: Math.sin(ang) * 1.35 + 0.1 + (rng() - 0.5) * 0.65,
      cls: 0,
    })
  }
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * i) / 15
    pts.push({
      x: 0.65 - Math.cos(ang) * 1.45 + (rng() - 0.5) * 0.65,
      y: 0.25 - Math.sin(ang) * 1.35 + (rng() - 0.5) * 0.65,
      cls: 1,
    })
  }
  return pts
})()

function gini(pts: Sample[]) {
  if (pts.length === 0) return 0
  const p0 = pts.filter((p) => p.cls === 0).length / pts.length
  return 2 * p0 * (1 - p0)
}

function trainBootstrapTree(
  pts: Sample[],
  depth: number,
  maxDepth: number,
  rng: () => number,
  randomFeature: boolean,
): MiniNode {
  const c0 = pts.filter((p) => p.cls === 0).length
  const c1 = pts.length - c0
  const pred: 0 | 1 = c1 > c0 ? 1 : 0
  if (depth >= maxDepth || c0 === 0 || c1 === 0 || pts.length < 3) return { pred }

  // Feature subsampling: pick 1 random feature 60% of the time if randomFeature enabled
  const feats: Array<'x' | 'y'> =
    randomFeature && rng() < 0.65 ? [rng() < 0.5 ? 'x' : 'y'] : ['x', 'y']

  let bestScore = Infinity
  let bestFeat: 'x' | 'y' | undefined
  let bestThresh = 0
  let bestL: Sample[] = []
  let bestR: Sample[] = []

  for (const f of feats) {
    const sorted = [...pts].sort((a, b) => a[f] - b[f])
    for (let i = 0; i < sorted.length - 1; i++) {
      if (Math.abs(sorted[i][f] - sorted[i + 1][f]) < 1e-5) continue
      const t = (sorted[i][f] + sorted[i + 1][f]) / 2
      const l = pts.filter((p) => p[f] <= t)
      const r = pts.filter((p) => p[f] > t)
      const score = (l.length * gini(l) + r.length * gini(r)) / pts.length
      if (score < bestScore) {
        bestScore = score
        bestFeat = f
        bestThresh = t
        bestL = l
        bestR = r
      }
    }
  }
  if (!bestFeat || bestL.length === 0 || bestR.length === 0) return { pred }
  return {
    pred,
    feat: bestFeat,
    thresh: bestThresh,
    left: trainBootstrapTree(bestL, depth + 1, maxDepth, rng, randomFeature),
    right: trainBootstrapTree(bestR, depth + 1, maxDepth, rng, randomFeature),
  }
}

function evalNode(n: MiniNode, x: number, y: number): 0 | 1 {
  if (!n.feat || n.thresh === undefined || !n.left || !n.right) return n.pred
  const val = n.feat === 'x' ? x : y
  return val <= n.thresh ? evalNode(n.left, x, y) : evalNode(n.right, x, y)
}

const W = 600
const H = 370
const MAIN = { x: 32, y: 24, w: 360, h: 312 }

const toX = (x: number, box: { x: number; w: number }) => box.x + ((x + 2.6) / 5.2) * box.w
const toY = (y: number, box: { y: number; h: number }) => box.y + box.h - ((y + 2.0) / 4.0) * box.h

export function RandomForestLab() {
  const [numTrees, setNumTrees] = useState(11)
  const [maxDepth, setMaxDepth] = useState(4)
  const [seed, setSeed] = useState(7)
  const [inspectTreeIdx, setInspectTreeIdx] = useState<number | null>(null)

  const forest = useMemo(() => {
    const rng = mulberry32(seed * 997 + maxDepth * 31)
    const trees: Array<{ tree: MiniNode; inBag: Set<number> }> = []
    for (let b = 0; b < numTrees; b++) {
      const boot: Sample[] = []
      const inBag = new Set<number>()
      for (let i = 0; i < DATA.length; i++) {
        const idx = Math.floor(rng() * DATA.length)
        boot.push(DATA[idx])
        inBag.add(idx)
      }
      trees.push({
        tree: trainBootstrapTree(boot, 0, maxDepth, rng, true),
        inBag,
      })
    }
    return trees
  }, [numTrees, maxDepth, seed])

  // Compute OOB Accuracy & Ensemble Accuracy
  const stats = useMemo(() => {
    let ensOk = 0
    let oobCorrect = 0
    let oobCount = 0
    for (let i = 0; i < DATA.length; i++) {
      const d = DATA[i]
      let votes1 = 0
      let oobVotes1 = 0
      let oobTrees = 0
      for (const item of forest) {
        const p = evalNode(item.tree, d.x, d.y)
        votes1 += p
        if (!item.inBag.has(i)) {
          oobVotes1 += p
          oobTrees++
        }
      }
      if ((votes1 * 2 >= forest.length ? 1 : 0) === d.cls) ensOk++
      if (oobTrees > 0) {
        oobCount++
        if ((oobVotes1 * 2 >= oobTrees ? 1 : 0) === d.cls) oobCorrect++
      }
    }
    const singleAcc =
      forest.reduce(
        (s, item) =>
          s + DATA.filter((d) => evalNode(item.tree, d.x, d.y) === d.cls).length / DATA.length,
        0,
      ) / forest.length
    return {
      ensAcc: ensOk / DATA.length,
      oobAcc: oobCount > 0 ? oobCorrect / oobCount : 0,
      singleAcc,
    }
  }, [forest])

  // Main 2D heatmap cells (either full forest vote or inspected single tree)
  const mainCells = useMemo(() => {
    const cols = 38
    const rows = 30
    const cw = MAIN.w / cols
    const ch = MAIN.h / rows
    const out: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = -2.6 + ((c + 0.5) / cols) * 5.2
        const py = 2.0 - ((r + 0.5) / rows) * 4.0
        let prob1 = 0
        if (inspectTreeIdx !== null && forest[inspectTreeIdx]) {
          prob1 = evalNode(forest[inspectTreeIdx].tree, px, py)
        } else {
          let sum = 0
          for (const item of forest) sum += evalNode(item.tree, px, py)
          prob1 = sum / forest.length
        }
        const distFromMid = Math.abs(prob1 - 0.5)
        const fill =
          distFromMid < 0.06
            ? 'rgba(15,23,42,0.75)'
            : prob1 >= 0.5
              ? `rgba(43,76,140,${(0.08 + distFromMid * 0.44).toFixed(3)})`
              : `rgba(217,72,72,${(0.08 + distFromMid * 0.44).toFixed(3)})`
        out.push({
          x: MAIN.x + c * cw,
          y: MAIN.y + r * ch,
          w: cw + 0.6,
          h: ch + 0.6,
          fill,
        })
      }
    }
    return out
  }, [forest, inspectTreeIdx])

  // Mini preview grids for first 6 trees on the right column
  const miniTrees = useMemo(() => {
    const shown = forest.slice(0, 6)
    const cols = 12
    const rows = 10
    return shown.map((item, idx) => {
      const cells: Array<{ r: number; c: number; cls: 0 | 1 }> = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = -2.6 + ((c + 0.5) / cols) * 5.2
          const py = 2.0 - ((r + 0.5) / rows) * 4.0
          cells.push({ r, c, cls: evalNode(item.tree, px, py) })
        }
      }
      return { idx, cells }
    })
  }, [forest])

  return (
    <SvgExportFrame
      title="隨機森林（Random Forest）Bootstrap 集成投票平滑化模擬"
      subtitle="右側呈現各棵獨立抽樣弱樹的鋸齒邊界（可點擊檢視單棵樹），左側呈現 B 棵樹投票後的平滑集成邊界"
      filename={`2.2-random-forest-B${numTrees}.svg`}
      onReset={() => {
        setNumTrees(11)
        setMaxDepth(4)
        setSeed(7)
        setInspectTreeIdx(null)
      }}
      headerActions={
        <button
          type="button"
          onClick={() => {
            setSeed((s) => s + 1)
            setInspectTreeIdx(null)
          }}
          className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-emerald-500 cursor-pointer"
        >
          重新 Bootstrap 抽樣
        </button>
      }
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">森林樹量 B（體會變異數壓低）</span>
                <strong className="text-emerald-600 dark:text-emerald-400">B = {numTrees} 棵</strong>
              </div>
              <input
                type="range"
                min={1}
                max={21}
                step={2}
                value={numTrees}
                onChange={(e) => {
                  setNumTrees(Number(e.target.value))
                  setInspectTreeIdx(null)
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">單棵樹最大深度 Max Depth</span>
                <strong className="text-indigo-600 dark:text-indigo-400">Depth = {maxDepth}</strong>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={maxDepth}
                onChange={(e) => setMaxDepth(Number(e.target.value))}
                className="w-full"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">集成多數決準確率</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {(stats.ensAcc * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">袋外驗證（OOB）準確率</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {(stats.oobAcc * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">單棵弱樹平均準確率</div>
              <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                {(stats.singleAcc * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          {/* Main Ensemble Title */}
          <text x={MAIN.x} y="16" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            {inspectTreeIdx !== null
              ? `單獨檢視第 #${inspectTreeIdx + 1} 棵樹（點擊下方「全部投票」返回）`
              : `隨機森林集成投票面（B = ${numTrees} 棵樹平均）`}
          </text>

          {/* Main Heatmap */}
          {mainCells.map((cell, i) => (
            <rect key={i} x={cell.x} y={cell.y} width={cell.w} height={cell.h} fill={cell.fill} />
          ))}
          <rect x={MAIN.x} y={MAIN.y} width={MAIN.w} height={MAIN.h} fill="none" stroke="currentColor" strokeOpacity="0.32" />

          {/* Samples (dim out-of-bag samples when inspecting a single tree!) */}
          {DATA.map((d, i) => {
            const isOOB =
              inspectTreeIdx !== null && forest[inspectTreeIdx] && !forest[inspectTreeIdx].inBag.has(i)
            const sx = toX(d.x, MAIN)
            const sy = toY(d.y, MAIN)
            return (
              <g key={i} opacity={isOOB ? 0.35 : 1}>
                {d.cls === 0 ? (
                  <circle cx={sx} cy={sy} r="4.6" fill="#d94848" stroke="#fff" strokeWidth="1.3" />
                ) : (
                  <polygon points={`${sx},${sy - 5.5} ${sx - 5},${sy + 4.4} ${sx + 5},${sy + 4.4}`} fill="#2b4c8c" stroke="#fff" strokeWidth="1.2" />
                )}
              </g>
            )
          })}

          {/* Right Column: Individual Bootstrap Trees Mini-Gallery */}
          <text x="410" y="16" fontSize="10.5" fontWeight="700" fill="var(--text-secondary)">
            個別 Bootstrap 樹縮圖（點擊檢視）
          </text>
          {miniTrees.map(({ idx, cells }) => {
            const col = idx % 2
            const row = Math.floor(idx / 2)
            const bx = 410 + col * 92
            const by = 26 + row * 94
            const bw = 82
            const bh = 68
            const active = inspectTreeIdx === idx
            return (
              <g
                key={idx}
                className="cursor-pointer"
                onClick={() => setInspectTreeIdx((cur) => (cur === idx ? null : idx))}
              >
                {cells.map((c, ci) => (
                  <rect
                    key={ci}
                    x={bx + (c.c * bw) / 12}
                    y={by + (c.r * bh) / 10}
                    width={bw / 12 + 0.5}
                    height={bh / 10 + 0.5}
                    fill={c.cls === 0 ? 'rgba(217,72,72,0.28)' : 'rgba(43,76,140,0.28)'}
                  />
                ))}
                <rect
                  x={bx}
                  y={by}
                  width={bw}
                  height={bh}
                  rx="4"
                  fill="none"
                  stroke={active ? '#19946b' : 'var(--border-subtle)'}
                  strokeWidth={active ? 2.4 : 1.2}
                />
                <text x={bx + bw / 2} y={by + bh + 13} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={active ? '#19946b' : 'var(--text-secondary)'} className="mono">
                  Tree #{idx + 1}
                </text>
              </g>
            )
          })}

          {/* Reset to Ensemble button inside SVG */}
          <g
            className="cursor-pointer"
            onClick={() => setInspectTreeIdx(null)}
          >
            <rect
              x="410"
              y="314"
              width="174"
              height="24"
              rx="6"
              fill={inspectTreeIdx === null ? '#19946b' : 'var(--bg-surface-alt)'}
              stroke="#19946b"
              strokeWidth="1.2"
            />
            <text
              x="497"
              y="330"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill={inspectTreeIdx === null ? '#ffffff' : '#19946b'}
            >
              顯示全部 {numTrees} 棵樹集成投票
            </text>
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
