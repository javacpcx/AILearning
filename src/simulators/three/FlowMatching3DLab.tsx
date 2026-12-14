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

interface FlowParticle {
  x0: [number, number, number] // Gaussian noise start (t = 0)
  x1: [number, number, number] // Clean 3D interlocked twin-ring target (t = 1)
  wobblePhase: number
  wobbleAmp: number
  color: THREE.Color
}

const PARTICLES: FlowParticle[] = (() => {
  const arr: FlowParticle[] = []
  let seed = 1337
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const gauss = () => {
    const u1 = Math.max(1e-6, rand())
    const u2 = rand()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  }

  const N = 180
  for (let i = 0; i < N; i++) {
    // Source x0: isotropic 3D Gaussian cloud
    const x0: [number, number, number] = [gauss() * 1.15, gauss() * 1.15, gauss() * 1.15]

    // Target x1: two interlocked 3D neon rings (Ring A in XY plane, Ring B in YZ plane!)
    const ring = i % 2
    const theta = (Math.floor(i / 2) / (N / 2)) * Math.PI * 2
    const R = 1.65
    const jitter = 0.09
    let x1: [number, number, number]
    let color: THREE.Color
    if (ring === 0) {
      x1 = [
        -0.72 + R * Math.cos(theta) + gauss() * jitter,
        R * Math.sin(theta) + gauss() * jitter,
        gauss() * jitter,
      ]
      color = new THREE.Color('#3b82f6')
    } else {
      x1 = [
        0.72 + gauss() * jitter,
        R * Math.sin(theta) + gauss() * jitter,
        R * Math.cos(theta) + gauss() * jitter,
      ]
      color = new THREE.Color('#ec4899')
    }
    arr.push({
      x0,
      x1,
      wobblePhase: rand() * Math.PI * 2,
      wobbleAmp: 0.55 + rand() * 0.55,
      color,
    })
  }
  return arr
})()

function evalParticlePos(p: FlowParticle, t: number, mode: 'flow' | 'ddpm'): [number, number, number] {
  if (mode === 'flow') {
    // Rectified Flow: strictly straight ODE path x_t = (1-t)x_0 + t x_1
    return [
      (1 - t) * p.x0[0] + t * p.x1[0],
      (1 - t) * p.x0[1] + t * p.x1[1],
      (1 - t) * p.x0[2] + t * p.x1[2],
    ]
  }
  // DDPM SDE: curved stochastic detour + high-frequency noise envelope vanishing at t -> 1
  const env = Math.sin(Math.PI * t)
  const dx = p.wobbleAmp * env * Math.sin(t * 11 + p.wobblePhase)
  const dy = p.wobbleAmp * env * Math.cos(t * 9.5 + p.wobblePhase * 1.3)
  const dz = p.wobbleAmp * env * Math.sin(t * 13 - p.wobblePhase)
  return [
    (1 - t) * p.x0[0] + t * p.x1[0] + dx,
    (1 - t) * p.x0[1] + t * p.x1[1] + dy,
    (1 - t) * p.x0[2] + t * p.x1[2] + dz,
  ]
}

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: '3D 雙環傳輸視角', position: [5.4, 3.8, 6.2], target: [0, 0, 0] },
  { id: 'front', label: '正面觀察雙環', position: [0, 0.5, 7.6], target: [0, 0, 0] },
  { id: 'top', label: '俯視速度軌跡', position: [0.01, 8.6, 0.01], target: [0, 0, 0] },
]

export default function FlowMatching3DLab() {
  const [mode, setMode] = useState<'flow' | 'ddpm'>('flow')
  const [tVal, setTVal] = useState(0.65)
  const [playing, setPlaying] = useState(true)

  const stateRef = useRef({ mode, tVal, playing })
  useEffect(() => {
    stateRef.current = { mode, tVal, playing }
  }, [mode, tVal, playing])

  const labels: Label3D[] = useMemo(
    () => [
      {
        id: 't-badge',
        text:
          mode === 'flow'
            ? `Flow Matching 直線速度場 (t = ${tVal.toFixed(2)})`
            : `DDPM 隨機擴散彎曲軌跡 (t = ${tVal.toFixed(2)})`,
        position: [0, 2.55, 0],
        bg: mode === 'flow' ? '#059669' : '#e11d48',
        emphasis: true,
      },
    ],
    [mode, tVal],
  )

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(8, 16, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -2.35
    scene.add(grid)

    // 180 instanced glowing particles
    const spGeo = new THREE.SphereGeometry(0.085, 14, 14)
    const inst = new THREE.InstancedMesh(
      spGeo,
      new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.15 }),
      PARTICLES.length,
    )
    const dummy = new THREE.Object3D()
    PARTICLES.forEach((p, idx) => {
      inst.setColorAt(idx, p.color)
      dummy.position.set(...p.x0)
      dummy.updateMatrix()
      inst.setMatrixAt(idx, dummy.matrix)
    })
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true
    scene.add(inst)

    // Sample 24 visible 3D trajectory ribbons comparing straight ODE vs wiggly SDE!
    const SAMPLE_COUNT = 24
    const SEG = 28
    const sampleLines: THREE.Line[] = []
    for (let s = 0; s < SAMPLE_COUNT; s++) {
      const pIdx = s * 7
      const lineGeo = new THREE.BufferGeometry()
      lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3))
      const line = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({
          color: PARTICLES[pIdx].color,
          transparent: true,
          opacity: 0.42,
        }),
      )
      scene.add(line)
      sampleLines.push(line)
    }

    let lastLineMode: 'flow' | 'ddpm' | null = null
    let clock = 0.65
    let syncAcc = 0

    const rebuildTrajectories = (m: 'flow' | 'ddpm') => {
      sampleLines.forEach((line, s) => {
        const p = PARTICLES[s * 7]
        const arr = line.geometry.attributes.position.array as Float32Array
        for (let k = 0; k <= SEG; k++) {
          const tk = k / SEG
          const [x, y, z] = evalParticlePos(p, tk, m)
          arr[k * 3] = x
          arr[k * 3 + 1] = y
          arr[k * 3 + 2] = z
        }
        line.geometry.attributes.position.needsUpdate = true
      })
    }

    return {
      update(dt: number) {
        let curT = stateRef.current.tVal
        const curMode = stateRef.current.mode

        if (lastLineMode !== curMode) {
          lastLineMode = curMode
          rebuildTrajectories(curMode)
        }

        if (stateRef.current.playing) {
          clock += dt * 0.34
          if (clock > 1.25) clock = 0
          curT = Math.min(1, clock)
          syncAcc += dt
          if (syncAcc > 0.05) {
            syncAcc = 0
            setTVal(Number(curT.toFixed(2)))
          }
        } else {
          clock = curT
        }

        for (let i = 0; i < PARTICLES.length; i++) {
          const [x, y, z] = evalParticlePos(PARTICLES[i], curT, curMode)
          dummy.position.set(x, y, z)
          dummy.updateMatrix()
          inst.setMatrixAt(i, dummy.matrix)
        }
        inst.instanceMatrix.needsUpdate = true
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D 流匹配（Flow Matching 直線 ODE）vs 擴散模型（DDPM 隨機彎曲軌跡）"
      subtitle="從 t=0 高斯雜訊球雲出發，生成 t=1 3D 雙環結構：親眼看懂為何 Flow Matching（Flux / SD3 核心）只需 4–8 步就能精準抵達目標分佈！"
      filename={`9.4-flow-matching-3d-${mode}.png`}
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setMode('flow')
        setTVal(0.65)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMode('flow')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === 'flow'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Flow Matching（筆直 ODE · 4–8 步）
              </button>
              <button
                type="button"
                onClick={() => setMode('ddpm')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === 'ddpm'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                DDPM 擴散（彎曲 SDE · 需 50 步）
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? '暫停傳輸' : '播放傳輸'}
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span>傳輸時間 t（0.00 純高斯雜訊 → 1.00 目標 3D 雙環）</span>
              <strong>t = {tVal.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={tVal}
              onChange={(e) => {
                setPlaying(false)
                setTVal(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={
                mode === 'flow'
                  ? String.raw`\frac{dx_t}{dt} = v_\theta(x_t, t) \approx x_1 - x_0 \implies \text{曲率趨近 0，大步長積分極速採樣}`
                  : String.raw`dx_t = f(x_t,t)\,dt + g(t)\,dW_t \implies \text{隨機布朗抖動使軌跡彎曲，需大量細小步數}`
              }
            />
          </div>
        </div>
      }
    />
  )
}
