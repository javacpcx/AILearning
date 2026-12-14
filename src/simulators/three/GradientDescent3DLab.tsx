import { Pause, Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MathFormula } from '../../components/MathFormula'
import {
  type CameraPreset,
  type Label3D,
  Lab3DViewport,
  type Scene3DContext,
} from '../../components/three/Lab3DViewport'

type TerrainId = 'ravine' | 'saddle' | 'multimin'

interface TerrainSpec {
  id: TerrainId
  name: string
  formula: string
  start: [number, number]
  evalLoss: (x: number, z: number) => number
  evalGrad: (x: number, z: number) => [number, number]
  yScale: number
  labels: Label3D[]
}

const TERRAINS: Record<TerrainId, TerrainSpec> = {
  ravine: {
    id: 'ravine',
    name: '狹長峽谷（Ravine）',
    formula: String.raw`L(w_1, w_2) = 0.14 w_1^2 + 1.35 w_2^2`,
    start: [-2.4, 1.35],
    evalLoss: (x, z) => 0.14 * x * x + 1.35 * z * z,
    evalGrad: (x, z) => [0.28 * x, 2.7 * z],
    yScale: 0.52,
    labels: [
      { id: 'min', text: 'Global Min (0,0)', position: [0, 0.32, 0], bg: '#059669', emphasis: true },
      { id: 'w1', text: 'w₁', position: [3.2, 0.15, 0] },
      { id: 'w2', text: 'w₂', position: [0, 0.15, 3.2] },
    ],
  },
  saddle: {
    id: 'saddle',
    name: '鞍點馬鞍面（Saddle Point）',
    formula: String.raw`L(w_1, w_2) = 0.32(w_1^2 - w_2^2) + 0.055(w_1^4 + w_2^4)`,
    start: [-2.15, 0.14],
    evalLoss: (x, z) => 0.32 * (x * x - z * z) + 0.055 * (x ** 4 + z ** 4) + 0.75,
    evalGrad: (x, z) => [0.64 * x + 0.22 * x ** 3, -0.64 * z + 0.22 * z ** 3],
    yScale: 0.78,
    labels: [
      { id: 'saddle', text: 'Saddle (0,0)', position: [0, 0.75 * 0.78 + 0.35, 0], bg: '#d97706', emphasis: true },
      { id: 'v1', text: 'Escaped Min', position: [0, 0.38, 1.71], bg: '#059669', emphasis: true },
      { id: 'w1', text: 'w₁', position: [3.2, 0.15, 0] },
      { id: 'w2', text: 'w₂', position: [0, 0.15, 3.2] },
    ],
  },
  multimin: {
    id: 'multimin',
    name: '雙谷局部極小（Local vs Global）',
    formula: String.raw`L(w_1, w_2) = 0.16 w_1^2 + 0.28 w_2^2 + 0.7\cos(1.35 w_1) + 0.18 w_1`,
    start: [-2.35, 1.3],
    evalLoss: (x, z) => 0.16 * x * x + 0.28 * z * z + 0.7 * Math.cos(1.35 * x) + 0.18 * x + 1.05,
    evalGrad: (x, z) => [0.32 * x - 0.945 * Math.sin(1.35 * x) + 0.18, 0.56 * z],
    yScale: 0.65,
    labels: [
      { id: 'gmin', text: 'Global Min', position: [-1.85, 0.85, 0], bg: '#059669', emphasis: true },
      { id: 'lmin', text: 'Local Min', position: [2.05, 1.25, 0], bg: '#dc2626', emphasis: true },
      { id: 'w1', text: 'w₁', position: [3.2, 0.15, 0] },
      { id: 'w2', text: 'w₂', position: [0, 0.15, 3.2] },
    ],
  },
}

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: '等角 3D', position: [5.4, 4.7, 5.6], target: [0, 0.5, 0] },
  { id: 'top', label: '俯視等高線', position: [0.01, 8.8, 0.01], target: [0, 0.2, 0] },
  { id: 'side', label: '峽谷切面', position: [6.8, 2.2, 1.6], target: [0, 0.7, 0] },
]

function lossToColor(norm: number): THREE.Color {
  const t = Math.max(0, Math.min(1, norm))
  const c = new THREE.Color()
  // Indigo -> Teal -> Amber -> Rose thermal map
  if (t < 0.35) {
    c.lerpColors(new THREE.Color('#2563eb'), new THREE.Color('#14b8a6'), t / 0.35)
  } else if (t < 0.7) {
    c.lerpColors(new THREE.Color('#14b8a6'), new THREE.Color('#f59e0b'), (t - 0.35) / 0.35)
  } else {
    c.lerpColors(new THREE.Color('#f59e0b'), new THREE.Color('#e11d48'), (t - 0.7) / 0.3)
  }
  return c
}

function computePaths(terrain: TerrainSpec, lr: number, beta: number, steps = 95) {
  const clamp = (v: number) => Math.max(-2.75, Math.min(2.75, v))

  // 1. Vanilla SGD
  const sgd: Array<[number, number, number]> = []
  let [sx, sz] = terrain.start
  for (let i = 0; i <= steps; i++) {
    sgd.push([sx, terrain.evalLoss(sx, sz) * terrain.yScale, sz])
    const [gx, gz] = terrain.evalGrad(sx, sz)
    sx = clamp(sx - lr * gx)
    sz = clamp(sz - lr * gz)
  }

  // 2. Momentum
  const mom: Array<[number, number, number]> = []
  let [mx, mz] = terrain.start
  let [vx, vz] = [0, 0]
  for (let i = 0; i <= steps; i++) {
    mom.push([mx, terrain.evalLoss(mx, mz) * terrain.yScale, mz])
    const [gx, gz] = terrain.evalGrad(mx, mz)
    vx = beta * vx + gx
    vz = beta * vz + gz
    mx = clamp(mx - lr * vx)
    mz = clamp(mz - lr * vz)
  }

  // 3. Adam
  const adam: Array<[number, number, number]> = []
  let [ax, az] = terrain.start
  let [m1x, m1z, v1x, v1z] = [0, 0, 0, 0]
  const b1 = 0.88
  const b2 = 0.99
  const eps = 1e-6
  const adamLr = lr * 1.45
  for (let i = 0; i <= steps; i++) {
    adam.push([ax, terrain.evalLoss(ax, az) * terrain.yScale, az])
    const [gx, gz] = terrain.evalGrad(ax, az)
    const t = i + 1
    m1x = b1 * m1x + (1 - b1) * gx
    m1z = b1 * m1z + (1 - b1) * gz
    v1x = b2 * v1x + (1 - b2) * gx * gx
    v1z = b2 * v1z + (1 - b2) * gz * gz
    const mhx = m1x / (1 - b1 ** t)
    const mhz = m1z / (1 - b1 ** t)
    const vhx = v1x / (1 - b2 ** t)
    const vhz = v1z / (1 - b2 ** t)
    ax = clamp(ax - adamLr * (mhx / (Math.sqrt(vhx) + eps)))
    az = clamp(az - adamLr * (mhz / (Math.sqrt(vhz) + eps)))
  }

  return { sgd, mom, adam }
}

export default function GradientDescent3DLab() {
  const [terrainId, setTerrainId] = useState<TerrainId>('saddle')
  const [lr, setLr] = useState(0.14)
  const [beta, setBeta] = useState(0.78)
  const [playing, setPlaying] = useState(true)
  const [progress, setProgress] = useState(0)

  const terrain = TERRAINS[terrainId]
  const paths = useMemo(() => computePaths(terrain, lr, beta, 95), [terrain, lr, beta])

  const stateRef = useRef({ playing, progress, paths })
  useEffect(() => {
    stateRef.current = { playing, progress, paths }
  }, [playing, progress, paths])

  const stepIdx = Math.min(95, Math.floor(progress * 95))
  const sgdEnd = paths.sgd[stepIdx]
  const momEnd = paths.mom[stepIdx]
  const adamEnd = paths.adam[stepIdx]

  const setupScene = useCallback(
    ({ scene, isDark }: Scene3DContext) => {
      // Floor reference grid
      const grid = new THREE.GridHelper(6.2, 12, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
      grid.position.y = -0.02
      scene.add(grid)

      // Build 3D Loss Surface mesh
      const seg = 56
      const size = 5.6
      const geom = new THREE.PlaneGeometry(size, size, seg, seg)
      geom.rotateX(-Math.PI / 2)
      const posAttr = geom.attributes.position
      const losses: number[] = []
      let minL = Infinity
      let maxL = -Infinity
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i)
        const z = posAttr.getZ(i)
        const l = terrain.evalLoss(x, z)
        const y = Math.min(3.4, l * terrain.yScale)
        posAttr.setY(i, y)
        losses.push(y)
        if (y < minL) minL = y
        if (y > maxL) maxL = y
      }
      const colors = new Float32Array(posAttr.count * 3)
      const span = Math.max(0.01, maxL - minL)
      for (let i = 0; i < posAttr.count; i++) {
        const c = lossToColor((losses[i] - minL) / span)
        colors[i * 3] = c.r
        colors[i * 3 + 1] = c.g
        colors[i * 3 + 2] = c.b
      }
      geom.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      geom.computeVertexNormals()

      const surfaceMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.42,
        metalness: 0.08,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
      })
      const surfaceMesh = new THREE.Mesh(geom, surfaceMat)
      scene.add(surfaceMesh)

      const wireMat = new THREE.MeshBasicMaterial({
        color: isDark ? '#e2e8f0' : '#1e293b',
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.09 : 0.08,
      })
      scene.add(new THREE.Mesh(geom.clone(), wireMat))

      // Create trajectory lines and rolling balls for SGD (rose), Momentum (amber), Adam (emerald)
      const makeTracker = (hex: string) => {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.135, 24, 24),
          new THREE.MeshStandardMaterial({ color: hex, roughness: 0.25, metalness: 0.2, emissive: hex, emissiveIntensity: 0.25 }),
        )
        const lineGeo = new THREE.BufferGeometry()
        lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(96 * 3), 3))
        const line = new THREE.Line(
          lineGeo,
          new THREE.LineBasicMaterial({ color: hex, linewidth: 2 }),
        )
        scene.add(sphere)
        scene.add(line)
        return { sphere, line, lineGeo }
      }

      const sgdT = makeTracker('#f43f5e')
      const momT = makeTracker('#f59e0b')
      const adamT = makeTracker('#10b981')

      let localProg = stateRef.current.progress
      let uiSyncAccum = 0

      const syncTrackers = (p: number) => {
        const curPaths = stateRef.current.paths
        const maxIdx = curPaths.sgd.length - 1
        const floatIdx = p * maxIdx
        const i0 = Math.floor(floatIdx)
        const i1 = Math.min(maxIdx, i0 + 1)
        const frac = floatIdx - i0

        const updateOne = (
          tracker: ReturnType<typeof makeTracker>,
          pts: Array<[number, number, number]>,
          yLift: number,
        ) => {
          const arr = tracker.lineGeo.attributes.position.array as Float32Array
          for (let k = 0; k <= i0; k++) {
            arr[k * 3] = pts[k][0]
            arr[k * 3 + 1] = Math.min(3.45, pts[k][1]) + yLift
            arr[k * 3 + 2] = pts[k][2]
          }
          const cx = pts[i0][0] + (pts[i1][0] - pts[i0][0]) * frac
          const cy = Math.min(3.45, pts[i0][1] + (pts[i1][1] - pts[i0][1]) * frac) + yLift
          const cz = pts[i0][2] + (pts[i1][2] - pts[i0][2]) * frac
          const nextIdx = Math.min(maxIdx, i0 + 1)
          arr[nextIdx * 3] = cx
          arr[nextIdx * 3 + 1] = cy
          arr[nextIdx * 3 + 2] = cz
          tracker.lineGeo.attributes.position.needsUpdate = true
          tracker.lineGeo.setDrawRange(0, nextIdx + 1)
          tracker.sphere.position.set(cx, cy + 0.08, cz)
        }

        updateOne(sgdT, curPaths.sgd, 0.05)
        updateOne(momT, curPaths.mom, 0.07)
        updateOne(adamT, curPaths.adam, 0.09)
      }

      syncTrackers(localProg)

      return {
        update(dt: number) {
          if (stateRef.current.playing) {
            localProg += dt * 0.22
            if (localProg > 1) localProg = 0
            uiSyncAccum += dt
            if (uiSyncAccum > 0.06) {
              uiSyncAccum = 0
              setProgress(localProg)
            }
          } else {
            localProg = stateRef.current.progress
          }
          syncTrackers(localProg)
        },
      }
    },
    [terrain],
  )

  return (
    <Lab3DViewport
      title="3D 損失地形與最佳化器競速（SGD vs Momentum vs Adam）"
      subtitle="拖曳旋轉 3D 曲面，直接觀察 SGD 在峽谷劇烈震盪或卡在鞍點，而 Momentum 與 Adam 順暢突破！"
      filename={`0.3-gradient-3d-${terrainId}.png`}
      presets={PRESETS}
      labels={terrain.labels}
      onResetState={() => {
        setLr(0.14)
        setBeta(0.78)
        setProgress(0)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          {/* Terrain selector + playback */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.values(TERRAINS) as TerrainSpec[]).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTerrainId(t.id)
                    setProgress(0)
                    setPlaying(true)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    terrainId === t.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? '暫停' : '播放'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setProgress(0)
                  setPlaying(true)
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重跑
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span>學習率 α</span>
                <strong>{lr.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.04}
                max={0.35}
                step={0.01}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span>動量係數 β</span>
                <strong>{beta.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.94}
                step={0.02}
                value={beta}
                onChange={(e) => setBeta(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span>迭代步數 t</span>
                <strong>{stepIdx} / 95</strong>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={progress}
                onChange={(e) => {
                  setPlaying(false)
                  setProgress(Number(e.target.value))
                }}
                className="w-full"
              />
            </label>
          </div>

          {/* Live Loss Comparison Readout */}
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-code">
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 flex items-center justify-between">
              <span className="font-bold text-rose-600 dark:text-rose-400">● SGD</span>
              <span>L = {(sgdEnd[1] / terrain.yScale).toFixed(3)}</span>
            </div>
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 flex items-center justify-between">
              <span className="font-bold text-amber-600 dark:text-amber-400">● Momentum</span>
              <span>L = {(momEnd[1] / terrain.yScale).toFixed(3)}</span>
            </div>
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 flex items-center justify-between">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">● Adam</span>
              <span>L = {(adamEnd[1] / terrain.yScale).toFixed(3)}</span>
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-center overflow-x-auto katex-compact">
            <MathFormula latex={terrain.formula} />
          </div>
        </div>
      }
    />
  )
}
