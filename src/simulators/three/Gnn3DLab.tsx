import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MathFormula } from '../../components/MathFormula'
import {
  type CameraPreset,
  type Label3D,
  Lab3DViewport,
  type Scene3DContext,
} from '../../components/three/Lab3DViewport'

interface Node3D {
  id: number
  label: string
  pos: [number, number, number]
  initFeat: [number, number, number] // RGB 3D node feature vector in [0, 1]
}

// 10-node 3D two-community molecular/network graph joined by a central bridge (nodes 4 <-> 5)
const NODES_3D: Node3D[] = [
  { id: 0, label: 'A1', pos: [-2.6, 1.3, 0.9], initFeat: [0.95, 0.18, 0.25] },
  { id: 1, label: 'A2', pos: [-2.8, -0.9, 1.1], initFeat: [0.92, 0.35, 0.15] },
  { id: 2, label: 'A3', pos: [-2.2, 0.6, -1.4], initFeat: [0.88, 0.15, 0.55] },
  { id: 3, label: 'A4', pos: [-1.7, -1.2, -0.9], initFeat: [0.85, 0.45, 0.2] },
  { id: 4, label: 'Bridge-L', pos: [-0.85, 0.15, 0.1], initFeat: [0.78, 0.32, 0.35] },
  { id: 5, label: 'Bridge-R', pos: [0.85, -0.15, -0.1], initFeat: [0.18, 0.62, 0.92] },
  { id: 6, label: 'B1', pos: [2.2, 1.25, -0.8], initFeat: [0.15, 0.85, 0.88] },
  { id: 7, label: 'B2', pos: [2.7, -0.85, -1.1], initFeat: [0.22, 0.92, 0.55] },
  { id: 8, label: 'B3', pos: [2.3, 0.55, 1.35], initFeat: [0.15, 0.45, 0.95] },
  { id: 9, label: 'B4', pos: [1.8, -1.25, 0.95], initFeat: [0.3, 0.88, 0.72] },
]

const EDGES_3D: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 4], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4],
  [4, 5], // inter-cluster bridge edge!
  [5, 6], [5, 7], [5, 8], [5, 9], [6, 7], [6, 8], [7, 9], [8, 9],
]

const ADJ: number[][] = (() => {
  const a: number[][] = Array.from({ length: NODES_3D.length }, (_, i) => [i]) // self-loop included
  for (const [u, v] of EDGES_3D) {
    a[u].push(v)
    a[v].push(u)
  }
  return a
})()

function simulateGnnHops(hops: number, mode: 'gcn' | 'gat') {
  let feats: Array<[number, number, number]> = NODES_3D.map((n) => [...n.initFeat])
  for (let h = 0; h < hops; h++) {
    const next: Array<[number, number, number]> = feats.map((_, v) => {
      const nbrs = ADJ[v]
      let weights: number[]
      if (mode === 'gcn') {
        const raw = nbrs.map((u) => 1 / Math.sqrt(ADJ[v].length * ADJ[u].length))
        const sum = raw.reduce((a, b) => a + b, 0)
        weights = raw.map((w) => w / sum)
      } else {
        // GAT: feature-similarity attention (preserves cluster boundaries better!)
        const fv = feats[v]
        const logits = nbrs.map((u) => {
          const fu = feats[u]
          const sim = fv[0] * fu[0] + fv[1] * fu[1] + fv[2] * fu[2]
          return Math.exp(sim * 4.2)
        })
        const sum = logits.reduce((a, b) => a + b, 0)
        weights = logits.map((l) => l / sum)
      }
      const out: [number, number, number] = [0, 0, 0]
      nbrs.forEach((u, k) => {
        out[0] += weights[k] * feats[u][0]
        out[1] += weights[k] * feats[u][1]
        out[2] += weights[k] * feats[u][2]
      })
      return out
    })
    feats = next
  }

  // Compute Dirichlet Energy (feature diversity across edges; drops toward 0 on Over-smoothing!)
  let energy = 0
  for (const [u, v] of EDGES_3D) {
    const df0 = feats[u][0] - feats[v][0]
    const df1 = feats[u][1] - feats[v][1]
    const df2 = feats[u][2] - feats[v][2]
    energy += df0 * df0 + df1 * df1 + df2 * df2
  }
  return { feats, energy: energy / EDGES_3D.length }
}

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: '3D 雙群落全景', position: [0.2, 3.8, 7.6], target: [0, 0, 0] },
  { id: 'bridge', label: '橋接節點特寫', position: [0.0, 1.5, 4.4], target: [0, 0, 0] },
  { id: 'top', label: '俯視拓樸', position: [0, 8.2, 0.2], target: [0, 0, 0] },
]

export default function Gnn3DLab() {
  const [hops, setHops] = useState(2)
  const [mode, setMode] = useState<'gcn' | 'gat'>('gcn')
  const [playing, setPlaying] = useState(true)

  const sim = useMemo(() => simulateGnnHops(hops, mode), [hops, mode])
  const stateRef = useRef({ hops, mode, playing, feats: sim.feats })
  useEffect(() => {
    stateRef.current = { hops, mode, playing, feats: sim.feats }
  }, [hops, mode, playing, sim.feats])

  const labels: Label3D[] = useMemo(
    () => [
      { id: 'bl', text: 'Bridge-L', position: [-0.85, 0.55, 0.1], bg: '#e11d48', emphasis: true },
      { id: 'br', text: 'Bridge-R', position: [0.85, 0.25, -0.1], bg: '#0284c7', emphasis: true },
      { id: 'ca', text: '紅色社群 (左)', position: [-2.4, 1.75, 0], bg: '#dc2626' },
      { id: 'cb', text: '青藍社群 (右)', position: [2.4, 1.7, 0], bg: '#0891b2' },
    ],
    [],
  )

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(9, 18, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -2.0
    scene.add(grid)

    // 3D Edges (cylindrical rods / lines)
    for (const [u, v] of EDGES_3D) {
      const pu = new THREE.Vector3(...NODES_3D[u].pos)
      const pv = new THREE.Vector3(...NODES_3D[v].pos)
      const isBridge = u === 4 && v === 5
      const curve = new THREE.LineCurve3(pu, pv)
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 1, isBridge ? 0.055 : 0.028, 8, false),
        new THREE.MeshStandardMaterial({
          color: isBridge ? '#f59e0b' : isDark ? '#64748b' : '#94a3b8',
          emissive: isBridge ? '#f59e0b' : '#000000',
          emissiveIntensity: isBridge ? 0.35 : 0,
        }),
      )
      scene.add(tube)
    }

    // 3D Node spheres (color encodes live 3D feature vector h_v^(l)!)
    const nodeGeo = new THREE.SphereGeometry(0.28, 24, 24)
    const nodeMats = NODES_3D.map((n) => {
      const c = new THREE.Color(...n.initFeat)
      const mat = new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.22,
        roughness: 0.26,
        metalness: 0.15,
      })
      const mesh = new THREE.Mesh(nodeGeo, mat)
      mesh.position.set(...n.pos)
      scene.add(mesh)
      return mat
    })

    // Animated glowing message packets traveling along edges!
    const packetGeo = new THREE.SphereGeometry(0.075, 12, 12)
    const packets = EDGES_3D.map(([u, v], idx) => {
      const m = new THREE.Mesh(
        packetGeo,
        new THREE.MeshBasicMaterial({ color: u === 4 && v === 5 ? '#facc15' : '#a5b4fc' }),
      )
      scene.add(m)
      return { mesh: m, a: new THREE.Vector3(...NODES_3D[u].pos), b: new THREE.Vector3(...NODES_3D[v].pos), offset: idx * 0.23 }
    })

    let hopAccum = 0
    const targetCol = new THREE.Color()

    return {
      update(dt: number, elapsed: number) {
        if (stateRef.current.playing) {
          hopAccum += dt
          if (hopAccum > 1.1) {
            hopAccum = 0
            setHops((prev) => (prev + 1) % 9)
          }
        }

        // Smoothly interpolate node RGB feature colors
        const fs = stateRef.current.feats
        nodeMats.forEach((mat, i) => {
          targetCol.setRGB(fs[i][0], fs[i][1], fs[i][2])
          mat.color.lerp(targetCol, Math.min(1, dt * 8))
          mat.emissive.copy(mat.color)
        })

        // Move message-passing pulses along edges
        packets.forEach((pk) => {
          const s = (elapsed * 0.85 + pk.offset) % 1
          pk.mesh.position.lerpVectors(pk.a, pk.b, s)
          pk.mesh.visible = stateRef.current.hops > 0
        })
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D 圖神經網路（GCN / GAT）：立體訊息傳遞與深層過度平滑（Over-smoothing）"
      subtitle="每個節點的 RGB 顏色即為其特徵向量 hᵥ⁽ˡ⁾：拉高層數觀察 GCN 如何在第 6–8 層把紅藍兩群全洗成同一種灰紫色，而 GAT 注意力能抵抗過度平滑！"
      filename={`9.3-gnn-3d-${mode}-hop${hops}.png`}
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setHops(2)
        setMode('gcn')
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMode('gcn')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === 'gcn'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                GCN（固定度數平均）
              </button>
              <button
                type="button"
                onClick={() => setMode('gat')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === 'gat'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                GAT（圖注意力護邊界）
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? '暫停跳數' : '自動傳遞'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false)
                  setHops((prev) => (prev + 1) % 9)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                +1 層
              </button>
            </div>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span>訊息傳遞深度 L（Hops）</span>
              <strong>L = {hops} / 8 層</strong>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={1}
              value={hops}
              onChange={(e) => {
                setPlaying(false)
                setHops(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
            <div className="overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\mathcal{E}_{\text{Dirichlet}}(L{=}${hops}) = \mathbf{${sim.energy.toFixed(3)}}`}
              />
            </div>
            <span
              className={`font-semibold ${
                sim.energy < 0.08
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {sim.energy < 0.08
                ? '⚠ 已出現嚴重過度平滑（節點特徵趨同）'
                : '✓ 節點保有良好社群辨識度'}
            </span>
          </div>
        </div>
      }
    />
  )
}
