import { Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MathFormula } from '../../components/MathFormula'
import {
  type CameraPreset,
  type Label3D,
  Lab3DViewport,
  type Scene3DContext,
} from '../../components/three/Lab3DViewport'

interface SwissPt {
  u: number // intrinsic arc parameter [0..1]
  v: number // ribbon width [-1..1]
  p3d: [number, number, number]
  pTsne: [number, number, number] // clean unfolded 2D ribbon
  pPca: [number, number, number] // linear PCA crush (overlapping rainbow layers!)
  color: THREE.Color
}

const SWISS_POINTS: SwissPt[] = (() => {
  const pts: SwissPt[] = []
  const nU = 34
  const nV = 9
  for (let iu = 0; iu < nU; iu++) {
    const u = iu / (nU - 1)
    const t = 1.5 * Math.PI + u * 2.85 * Math.PI
    const r = 0.24 * t
    const col = new THREE.Color().setHSL(0.72 - u * 0.72, 0.85, 0.54)
    for (let iv = 0; iv < nV; iv++) {
      const v = (iv / (nV - 1) - 0.5) * 2
      const x = r * Math.cos(t)
      const y = v * 1.45
      const z = r * Math.sin(t)
      // Unfolded manifold (t-SNE / Isomap ideal): x along u, y along v, flat z=0
      const ux = (u - 0.5) * 5.6
      const uy = v * 1.45
      // Linear PCA projection onto best 2D plane (x-y): crushes z-depth so layers overlap!
      const px = x * 1.05
      const py = y
      pts.push({
        u,
        v,
        p3d: [x, y, z],
        pTsne: [ux, uy, 0],
        pPca: [px, py, 0],
        color: col,
      })
    }
  }
  return pts
})()

// Focus point index near middle of the spiral to highlight true manifold neighbors
const FOCUS_IDX = Math.floor(SWISS_POINTS.length * 0.52)

const PRESETS: CameraPreset[] = [
  { id: 'spiral', label: '3D 瑞士捲側面', position: [5.4, 3.6, 5.8], target: [0, 0, 0] },
  { id: 'axis', label: '沿捲心直視', position: [0.05, 8.6, 0.4], target: [0, 0, 0] },
  { id: 'flat', label: '2D 展開正面', position: [0, 0.2, 7.6], target: [0, 0, 0] },
]

export default function TsneSwissRoll3DLab() {
  const [method, setMethod] = useState<'tsne' | 'pca'>('tsne')
  const [morph, setMorph] = useState(0.35) // 0 = 3D Swiss Roll, 1 = 2D projected
  const [playing, setPlaying] = useState(true)

  const stateRef = useRef({ method, morph, playing })
  useEffect(() => {
    stateRef.current = { method, morph, playing }
  }, [method, morph, playing])

  const labels: Label3D[] = useMemo(() => {
    const startPt = SWISS_POINTS[4]
    const endPt = SWISS_POINTS[SWISS_POINTS.length - 5]
    const lerpPt = (pt: SwissPt): [number, number, number] => {
      const dst = method === 'tsne' ? pt.pTsne : pt.pPca
      return [
        pt.p3d[0] + (dst[0] - pt.p3d[0]) * morph,
        pt.p3d[1] + (dst[1] - pt.p3d[1]) * morph + 0.35,
        pt.p3d[2] + (dst[2] - pt.p3d[2]) * morph,
      ]
    }
    return [
      { id: 'inner', text: '內層流形起點 (u=0)', position: lerpPt(startPt), bg: '#4f46e5', emphasis: true },
      { id: 'outer', text: '外層流形終點 (u=1)', position: lerpPt(endPt), bg: '#e11d48', emphasis: true },
    ]
  }, [method, morph])

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(7.4, 14, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -2.1
    scene.add(grid)

    // InstancedMesh for 306 crisp rainbow spheres
    const sphereGeo = new THREE.SphereGeometry(0.1, 16, 16)
    const sphereMat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 })
    const inst = new THREE.InstancedMesh(sphereGeo, sphereMat, SWISS_POINTS.length)
    const dummy = new THREE.Object3D()
    SWISS_POINTS.forEach((pt, idx) => {
      inst.setColorAt(idx, pt.color)
      dummy.position.set(...pt.p3d)
      dummy.updateMatrix()
      inst.setMatrixAt(idx, dummy.matrix)
    })
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true
    scene.add(inst)

    // Highlight k-nearest intrinsic manifold neighbors around FOCUS_IDX
    const focus = SWISS_POINTS[FOCUS_IDX]
    const neighborIndices = SWISS_POINTS.map((p, i) => ({
      i,
      d: Math.hypot(p.u - focus.u, (p.v - focus.v) * 0.16),
    }))
      .filter((x) => x.i !== FOCUS_IDX)
      .sort((a, b) => a.d - b.d)
      .slice(0, 8)
      .map((x) => x.i)

    const edgeGeo = new THREE.BufferGeometry()
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(neighborIndices.length * 2 * 3), 3))
    const edgeLines = new THREE.LineSegments(
      edgeGeo,
      new THREE.LineBasicMaterial({ color: isDark ? '#facc15' : '#0f172a', linewidth: 2 }),
    )
    scene.add(edgeLines)

    const focusHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 20, 20),
      new THREE.MeshBasicMaterial({ color: '#facc15', wireframe: true }),
    )
    scene.add(focusHalo)

    let phase = 0.6
    let syncAcc = 0

    const updatePositions = (curMorph: number, curMethod: 'tsne' | 'pca') => {
      const getPos = (pt: SwissPt): [number, number, number] => {
        const dst = curMethod === 'tsne' ? pt.pTsne : pt.pPca
        return [
          pt.p3d[0] + (dst[0] - pt.p3d[0]) * curMorph,
          pt.p3d[1] + (dst[1] - pt.p3d[1]) * curMorph,
          pt.p3d[2] + (dst[2] - pt.p3d[2]) * curMorph,
        ]
      }

      for (let i = 0; i < SWISS_POINTS.length; i++) {
        const [x, y, z] = getPos(SWISS_POINTS[i])
        dummy.position.set(x, y, z)
        dummy.scale.setScalar(i === FOCUS_IDX ? 1.45 : 1.0)
        dummy.updateMatrix()
        inst.setMatrixAt(i, dummy.matrix)
      }
      inst.instanceMatrix.needsUpdate = true

      const fPos = getPos(focus)
      focusHalo.position.set(...fPos)

      const eArr = edgeGeo.attributes.position.array as Float32Array
      neighborIndices.forEach((ni, k) => {
        const nPos = getPos(SWISS_POINTS[ni])
        eArr[k * 6] = fPos[0]
        eArr[k * 6 + 1] = fPos[1]
        eArr[k * 6 + 2] = fPos[2]
        eArr[k * 6 + 3] = nPos[0]
        eArr[k * 6 + 4] = nPos[1]
        eArr[k * 6 + 5] = nPos[2]
      })
      edgeGeo.attributes.position.needsUpdate = true
    }

    updatePositions(stateRef.current.morph, stateRef.current.method)

    return {
      update(dt: number) {
        let curMorph = stateRef.current.morph
        if (stateRef.current.playing) {
          phase += dt * 0.95
          curMorph = 0.5 - 0.5 * Math.cos(phase)
          syncAcc += dt
          if (syncAcc > 0.05) {
            syncAcc = 0
            setMorph(Number(curMorph.toFixed(2)))
          }
        }
        updatePositions(curMorph, stateRef.current.method)
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D 瑞士捲（Swiss Roll）非線性流形展開：t-SNE vs PCA 壓扁對決"
      subtitle="切換「t-SNE 流形展開」與「PCA 線性壓扁」：前者沿局部鄰域攤開乾淨彩虹帶，後者直接把捲軸壓扁造成不同層混疊！"
      filename={`4.2-swiss-roll-3d-${method}.png`}
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setMethod('tsne')
        setMorph(0.35)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMethod('tsne')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  method === 'tsne'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                t-SNE 非線性流形展開（保留鄰居）
              </button>
              <button
                type="button"
                onClick={() => setMethod('pca')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  method === 'pca'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                PCA 線性正交投影（壓扁混疊）
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? '暫停展開' : '自動展開'}
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span>降維進度（0% 原始 3D 瑞士捲 → 100% 2D 嵌入平面）</span>
              <strong>{Math.round(morph * 100)}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={morph}
              onChange={(e) => {
                setPlaying(false)
                setMorph(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="overflow-x-auto katex-compact">
              <MathFormula
                latex={
                  method === 'tsne'
                    ? String.raw`\text{KL}(P \| Q) = \sum_{i \neq j} p_{ij}\log\frac{p_{ij}}{q_{ij}} \;\implies\; \text{流形鄰居不混疊}`
                    : String.raw`\mathbf{z} = W_{\text{PCA}}^T \mathbf{x} \;\implies\; \text{非線性捲層被迫垂直重疊}`
                }
              />
            </div>
            <span
              className={`font-semibold ${
                method === 'tsne'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {method === 'tsne' ? '✓ 彩虹漸層完整分離' : '✗ 藍／綠／紅多層嚴重重疊'}
            </span>
          </div>
        </div>
      }
    />
  )
}
