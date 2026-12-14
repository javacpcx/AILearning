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

// Build an orthonormal 3D basis for a tilted elongated ellipsoid (λ1 >> λ2 >> λ3)
const PC1 = new THREE.Vector3(0.78, 0.42, 0.46).normalize()
const PC2 = new THREE.Vector3(-0.52, 0.84, 0.14).normalize()
const PC3 = new THREE.Vector3().crossVectors(PC1, PC2).normalize()

interface CloudPt {
  orig: THREE.Vector3
  projGood: THREE.Vector3 // projected onto PC1-PC2 plane (keeps ~94% variance!)
  projBad: THREE.Vector3 // projected onto PC2-PC3 plane (loses PC1!)
  c1: number
}

const CLOUD: CloudPt[] = (() => {
  const pts: CloudPt[] = []
  let seed = 42
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const gauss = () => {
    const u1 = Math.max(1e-6, rand())
    const u2 = rand()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  }
  for (let i = 0; i < 84; i++) {
    const c1 = gauss() * 1.65 // large variance along PC1
    const c2 = gauss() * 0.72 // medium variance along PC2
    const c3 = gauss() * 0.28 // small noise along PC3
    const orig = new THREE.Vector3()
      .addScaledVector(PC1, c1)
      .addScaledVector(PC2, c2)
      .addScaledVector(PC3, c3)
    const projGood = new THREE.Vector3().addScaledVector(PC1, c1).addScaledVector(PC2, c2)
    const projBad = new THREE.Vector3().addScaledVector(PC2, c2).addScaledVector(PC3, c3)
    pts.push({ orig, projGood, projBad, c1 })
  }
  return pts
})()

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: '3D 橢球全景', position: [5.4, 3.8, 5.6], target: [0, 0, 0] },
  { id: 'pc12', label: '直視 PC1–PC2 主平面', position: [PC3.x * 7.6, PC3.y * 7.6, PC3.z * 7.6], target: [0, 0, 0] },
  { id: 'edge', label: '側視正交殘差', position: [PC2.x * 7.4, PC2.y * 7.4, PC2.z * 7.4], target: [0, 0, 0] },
]

export default function Pca3DLab() {
  const [planeMode, setPlaneMode] = useState<'good' | 'bad'>('good')
  const [collapse, setCollapse] = useState(0.35) // 0 = 3D cloud with drop lines, 1 = flattened 2D projection
  const [playing, setPlaying] = useState(false)

  const stateRef = useRef({ planeMode, collapse, playing })
  useEffect(() => {
    stateRef.current = { planeMode, collapse, playing }
  }, [planeMode, collapse, playing])

  const evr = useMemo(() => {
    const v1 = 1.65 ** 2
    const v2 = 0.72 ** 2
    const v3 = 0.28 ** 2
    const tot = v1 + v2 + v3
    return planeMode === 'good' ? ((v1 + v2) / tot) * 100 : ((v2 + v3) / tot) * 100
  }, [planeMode])

  const labels: Label3D[] = useMemo(
    () => [
      { id: 'pc1', text: 'PC1 (λ₁ 最大主軸)', position: [PC1.x * 3.1, PC1.y * 3.1 + 0.15, PC1.z * 3.1], bg: '#e11d48', emphasis: true },
      { id: 'pc2', text: 'PC2 (λ₂ 次主軸)', position: [PC2.x * 2.1, PC2.y * 2.1 + 0.15, PC2.z * 2.1], bg: '#059669', emphasis: true },
      { id: 'pc3', text: 'PC3 (λ₃ 雜訊軸)', position: [PC3.x * 1.4, PC3.y * 1.4 + 0.15, PC3.z * 1.4], bg: '#64748b', emphasis: true },
    ],
    [],
  )

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(6.6, 12, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -2.3
    scene.add(grid)

    // Eigenvector arrows PC1, PC2, PC3
    const origin = new THREE.Vector3(0, 0, 0)
    scene.add(new THREE.ArrowHelper(PC1, origin, 2.9, '#e11d48', 0.26, 0.14))
    scene.add(new THREE.ArrowHelper(PC2, origin, 1.9, '#059669', 0.22, 0.12))
    scene.add(new THREE.ArrowHelper(PC3, origin, 1.2, '#64748b', 0.18, 0.1))

    // Two translucent projection planes (Good: PC1-PC2, Bad: PC2-PC3)
    const makeOrientedPlane = (u: THREE.Vector3, v: THREE.Vector3, hex: string) => {
      const geo = new THREE.PlaneGeometry(5.8, 3.6)
      const normal = new THREE.Vector3().crossVectors(u, v).normalize()
      const basis = new THREE.Matrix4().makeBasis(u, v, normal)
      geo.applyMatrix4(basis)
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          color: hex,
          transparent: true,
          opacity: 0.2,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      )
      mesh.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.7 }),
        ),
      )
      scene.add(mesh)
      return mesh
    }
    const goodPlane = makeOrientedPlane(PC1, PC2, '#10b981')
    const badPlane = makeOrientedPlane(PC2, PC3, '#f43f5e')

    // 3D data points (InstancedMesh)
    const sphereGeo = new THREE.SphereGeometry(0.085, 16, 16)
    const inst = new THREE.InstancedMesh(
      sphereGeo,
      new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.12 }),
      CLOUD.length,
    )
    const dummy = new THREE.Object3D()
    CLOUD.forEach((pt, idx) => {
      const norm = Math.max(0, Math.min(1, (pt.c1 + 3.2) / 6.4))
      inst.setColorAt(idx, new THREE.Color().setHSL(0.62 - norm * 0.55, 0.85, 0.55))
      dummy.position.copy(pt.orig)
      dummy.updateMatrix()
      inst.setMatrixAt(idx, dummy.matrix)
    })
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true
    scene.add(inst)

    // Orthogonal residual segments (from current point to projected shadow on plane)
    const resGeo = new THREE.BufferGeometry()
    resGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CLOUD.length * 2 * 3), 3))
    const resLines = new THREE.LineSegments(
      resGeo,
      new THREE.LineBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.65 }),
    )
    scene.add(resLines)

    let phase = 0.7
    let syncAcc = 0
    const tmp = new THREE.Vector3()

    const sync = (c: number, mode: 'good' | 'bad') => {
      goodPlane.visible = mode === 'good'
      badPlane.visible = mode === 'bad'
      const arr = resGeo.attributes.position.array as Float32Array
      CLOUD.forEach((pt, i) => {
        const target = mode === 'good' ? pt.projGood : pt.projBad
        tmp.lerpVectors(pt.orig, target, c)
        dummy.position.copy(tmp)
        dummy.updateMatrix()
        inst.setMatrixAt(i, dummy.matrix)

        arr[i * 6] = tmp.x
        arr[i * 6 + 1] = tmp.y
        arr[i * 6 + 2] = tmp.z
        arr[i * 6 + 3] = target.x
        arr[i * 6 + 4] = target.y
        arr[i * 6 + 5] = target.z
      })
      inst.instanceMatrix.needsUpdate = true
      resGeo.attributes.position.needsUpdate = true
    }

    sync(stateRef.current.collapse, stateRef.current.planeMode)

    return {
      update(dt: number) {
        let curC = stateRef.current.collapse
        if (stateRef.current.playing) {
          phase += dt * 1.05
          curC = 0.5 - 0.5 * Math.cos(phase)
          syncAcc += dt
          if (syncAcc > 0.05) {
            syncAcc = 0
            setCollapse(Number(curC.toFixed(2)))
          }
        }
        sync(curC, stateRef.current.planeMode)
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D 主成分分析（PCA）：橢球點雲旋轉投影與正交殘差最小化"
      subtitle="橘色短線即為每個點的「正交重建誤差」：投影到 PC1–PC2 主平面誤差極短（保留 97.6% 資訊），改投 PC2–PC3 則資訊瞬間大失真！"
      filename={`4.1-pca-3d-${planeMode}.png`}
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setPlaneMode('good')
        setCollapse(0.35)
        setPlaying(false)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPlaneMode('good')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  planeMode === 'good'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                投影至 PC1–PC2 最佳主平面
              </button>
              <button
                type="button"
                onClick={() => setPlaneMode('bad')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  planeMode === 'bad'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                投影至 PC2–PC3 錯誤次平面
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? '暫停投影' : '投影壓平動畫'}
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span>降維壓平進度（0% 原始 3D → 100% 投影至 2D 平面）</span>
              <strong>{Math.round(collapse * 100)}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={collapse}
              onChange={(e) => {
                setPlaying(false)
                setCollapse(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
            <div className="overflow-x-auto katex-compact">
              <MathFormula
                latex={
                  planeMode === 'good'
                    ? String.raw`\text{EVR}_{1+2} = \frac{\lambda_1 + \lambda_2}{\lambda_1+\lambda_2+\lambda_3} = \mathbf{${evr.toFixed(1)}\%}`
                    : String.raw`\text{EVR}_{2+3} = \frac{\lambda_2 + \lambda_3}{\lambda_1+\lambda_2+\lambda_3} = \mathbf{${evr.toFixed(1)}\%}`
                }
              />
            </div>
            <span
              className={`font-semibold ${
                planeMode === 'good'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {planeMode === 'good' ? '✓ 殘差極小、保留絕大多數變異' : '✗ 丟失主軸 λ₁、重建誤差暴增'}
            </span>
          </div>
        </div>
      }
    />
  )
}
