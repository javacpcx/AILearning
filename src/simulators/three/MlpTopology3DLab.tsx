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

// Classic 2-arm intertwined spiral dataset in 2D that becomes linearly separable when folded into 3D!
interface SpiralPt {
  x0: number
  z0: number
  cls: 0 | 1
  // Target 3D folded coordinates after MLP hidden layer warp
  x1: number
  y1: number
  z1: number
}

// Smooth diffeomorphic 3D warp representing an MLP hidden layer folding the 2D sheet
function warpSheet(x: number, z: number): [number, number, number] {
  const r = Math.hypot(x, z)
  const theta = Math.atan2(z, x)
  // Unwind spiral phase & lift into 3D space so arm 0 rises up (+Y) and arm 1 dips down (-Y)
  const phase = theta - 1.55 * r
  const lift = 1.18 * Math.sin(phase) * Math.tanh(r * 1.15)
  const twistX = x * 0.92 + 0.18 * Math.cos(phase)
  const twistZ = z * 0.92 + 0.18 * Math.sin(phase)
  return [twistX, lift, twistZ]
}

const SPIRAL_PTS: SpiralPt[] = (() => {
  const pts: SpiralPt[] = []
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 1; i <= 26; i++) {
      const u = i / 26
      const r = 0.28 + u * 2.15
      const theta = 1.55 * r + (arm === 0 ? Math.PI / 2 : -Math.PI / 2)
      const x0 = r * Math.cos(theta)
      const z0 = r * Math.sin(theta)
      const [x1, y1, z1] = warpSheet(x0, z0)
      pts.push({ x0, z0, cls: arm as 0 | 1, x1, y1, z1 })
    }
  }
  return pts
})()

const PRESETS: CameraPreset[] = [
  { id: 'fold', label: '3D 空間摺疊視角', position: [5.4, 3.6, 5.4], target: [0, 0, 0] },
  { id: 'input2d', label: '2D 輸入螺旋（交纏）', position: [0.01, 8.6, 0.01], target: [0, 0, 0] },
  { id: 'cut', label: '側面線性切割', position: [6.8, 0.7, 0.8], target: [0, 0, 0] },
]

export default function MlpTopology3DLab() {
  const [fold, setFold] = useState(0.95) // 0 = raw 2D input space, 1 = MLP hidden-layer 3D representation
  const [playing, setPlaying] = useState(true)

  const stateRef = useRef({ fold, playing })
  useEffect(() => {
    stateRef.current = { fold, playing }
  }, [fold, playing])

  const acc = useMemo(() => {
    if (fold < 0.08) return 53.8
    let ok = 0
    for (const p of SPIRAL_PTS) {
      const y = p.y1 * fold
      const pred = y >= 0 ? 0 : 1
      if (pred === p.cls) ok++
    }
    return (ok / SPIRAL_PTS.length) * 100
  }, [fold])

  const labels: Label3D[] = useMemo(
    () => [
      { id: 'c0', text: 'Class A (藍螺旋 → 摺疊至上方)', position: [-1.4, 1.15 * fold + 0.35, 1.2], bg: '#3b82f6', emphasis: true },
      { id: 'c1', text: 'Class B (紅螺旋 → 壓低至下方)', position: [1.4, -1.15 * fold - 0.15, -1.2], bg: '#f43f5e', emphasis: true },
      { id: 'hp', text: '輸出層線性超平面 wᵀh + b = 0', position: [2.2, 0.12, 2.2], bg: '#059669', emphasis: true },
    ],
    [fold],
  )

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    // Deformable input coordinate grid sheet
    const seg = 34
    const sheetGeo = new THREE.PlaneGeometry(5.2, 5.2, seg, seg)
    sheetGeo.rotateX(-Math.PI / 2)
    const baseXZ: Array<[number, number]> = []
    const posAttr = sheetGeo.attributes.position
    for (let i = 0; i < posAttr.count; i++) {
      baseXZ.push([posAttr.getX(i), posAttr.getZ(i)])
    }
    const warpedXYZ = baseXZ.map(([x, z]) => warpSheet(x, z))

    const sheetMesh = new THREE.Mesh(
      sheetGeo,
      new THREE.MeshBasicMaterial({
        color: isDark ? '#818cf8' : '#4f46e5',
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.24 : 0.2,
      }),
    )
    scene.add(sheetMesh)

    // Translucent linear output separating hyperplane at y = 0
    const planeGeo = new THREE.PlaneGeometry(5.6, 5.6)
    planeGeo.rotateX(-Math.PI / 2)
    const cutPlane = new THREE.Mesh(
      planeGeo,
      new THREE.MeshStandardMaterial({
        color: '#10b981',
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    cutPlane.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(planeGeo),
        new THREE.LineBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.8 }),
      ),
    )
    scene.add(cutPlane)

    // Spiral data spheres
    const spGeo = new THREE.SphereGeometry(0.11, 20, 20)
    const spMeshes = SPIRAL_PTS.map((p) => {
      const hex = p.cls === 0 ? '#3b82f6' : '#f43f5e'
      const m = new THREE.Mesh(
        spGeo,
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.25,
          emissive: hex,
          emissiveIntensity: 0.2,
        }),
      )
      scene.add(m)
      return m
    })

    let phase = 1.4
    let syncAcc = 0

    const applyFold = (f: number) => {
      const pAttr = sheetGeo.attributes.position
      for (let i = 0; i < baseXZ.length; i++) {
        const [bx, bz] = baseXZ[i]
        const [wx, wy, wz] = warpedXYZ[i]
        pAttr.setXYZ(i, bx + (wx - bx) * f, wy * f, bz + (wz - bz) * f)
      }
      pAttr.needsUpdate = true

      SPIRAL_PTS.forEach((p, idx) => {
        spMeshes[idx].position.set(
          p.x0 + (p.x1 - p.x0) * f,
          p.y1 * f,
          p.z0 + (p.z1 - p.z0) * f,
        )
      })
      cutPlane.visible = f > 0.12
    }

    applyFold(stateRef.current.fold)

    return {
      update(dt: number) {
        let curF = stateRef.current.fold
        if (stateRef.current.playing) {
          phase += dt * 0.95
          curF = 0.5 - 0.5 * Math.cos(phase)
          syncAcc += dt
          if (syncAcc > 0.05) {
            syncAcc = 0
            setFold(Number(curF.toFixed(2)))
          }
        }
        applyFold(curF)
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="MLP 3D 拓樸摺疊：深度網路如何把交纏螺旋「折疊」成線性可分？"
      subtitle="紫色網格代表特徵空間本身——隱藏層的非線性活化函數不是畫彎曲線，而是直接把整個空間扭轉折疊，讓最後一層用一片平面就能完美切割！"
      filename="5.1-mlp-topology-3d.png"
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setFold(0.95)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex-1 min-w-[200px] space-y-1 text-xs">
              <div className="flex justify-between font-mono-code">
                <span>隱藏層非線性空間摺疊強度（0% 原始 2D → 100% 隱藏層表徵）</span>
                <strong>{Math.round(fold * 100)}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={fold}
                onChange={(e) => {
                  setPlaying(false)
                  setFold(Number(e.target.value))
                }}
                className="w-full"
              />
            </label>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer shrink-0"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? '暫停摺疊' : '摺疊動畫'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
            <div className="overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\mathbf{h} = \sigma(W_1 \mathbf{x} + \mathbf{b}_1) \;\xrightarrow{\text{空間摺疊}}\; \hat{y} = \text{sign}(\mathbf{w}_2^T \mathbf{h} + b_2)`}
              />
            </div>
            <span className="font-mono-code font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
              輸出平面準確率：{acc.toFixed(1)}%
            </span>
          </div>
        </div>
      }
    />
  )
}
