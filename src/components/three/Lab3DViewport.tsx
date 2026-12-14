import { Camera, Download, Move3d, RotateCcw } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { PRO_UI } from '../../i18n/proUiStrings'
import { useI18n } from '../../i18n/useI18n'

export interface CameraPreset {
  id: string
  label: string
  position: [number, number, number]
  target: [number, number, number]
}

export interface Label3D {
  id: string
  text: string
  position: [number, number, number]
  color?: string
  bg?: string
  emphasis?: boolean
}

export interface Scene3DContext {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  isDark: boolean
}

interface Lab3DViewportProps {
  title: string
  subtitle?: string
  filename: string
  presets: CameraPreset[]
  labels?: Label3D[]
  heightClass?: string
  onResetState?: () => void
  headerActions?: ReactNode
  footer?: ReactNode
  /**
   * Called once on mount (and if dark mode changes) to populate static/dynamic scene objects.
   * Return an optional `{ update(dt, elapsed), dispose() }` controller.
   */
  setupScene: (ctx: Scene3DContext) => {
    update?: (dt: number, elapsed: number) => void
    dispose?: () => void
  } | void
}

interface ProjectedLabel extends Label3D {
  x: number
  y: number
  visible: boolean
}

export function Lab3DViewport({
  title,
  subtitle,
  filename,
  presets,
  labels = [],
  heightClass = 'h-[340px] sm:h-[410px]',
  onResetState,
  headerActions,
  footer,
  setupScene,
}: Lab3DViewportProps) {
  const { locale } = useI18n()
  const ui = PRO_UI[locale].viewport

  const containerRef = useRef<HTMLDivElement | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const labelsRef = useRef<Label3D[]>(labels)
  const labelElsRef = useRef<Map<string, HTMLDivElement>>(new Map())

  const animTargetRef = useRef<{
    pos: THREE.Vector3
    target: THREE.Vector3
    active: boolean
  }>({
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
    active: false,
  })

  const [activePreset, setActivePreset] = useState<string>(presets[0]?.id ?? 'default')
  const [webglError, setWebglError] = useState(false)
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  )

  useEffect(() => {
    labelsRef.current = labels
  }, [labels])

  // Watch html.dark class changes so 3D canvas background adapts automatically
  useEffect(() => {
    const htmlEl = document.documentElement
    const obs = new MutationObserver(() => {
      setIsDark(htmlEl.classList.contains('dark'))
    })
    obs.observe(htmlEl, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])

  const applyCameraPreset = useCallback((preset: CameraPreset, instant = false) => {
    setActivePreset(preset.id)
    const cam = cameraRef.current
    const ctrls = controlsRef.current
    if (!cam || !ctrls) return
    if (instant) {
      cam.position.set(...preset.position)
      ctrls.target.set(...preset.target)
      ctrls.update()
      animTargetRef.current.active = false
    } else {
      animTargetRef.current.pos.set(...preset.position)
      animTargetRef.current.target.set(...preset.target)
      animTargetRef.current.active = true
    }
  }, [])

  const initialPresetRef = useRef<CameraPreset | undefined>(presets[0])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    } catch {
      window.requestAnimationFrame(() => setWebglError(true))
      return
    }

    const width = container.clientWidth || 640
    const height = container.clientHeight || 380
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(isDark ? '#0f172a' : '#f8fafc')
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120)
    const firstPreset = initialPresetRef.current
    if (firstPreset) {
      camera.position.set(...firstPreset.position)
    } else {
      camera.position.set(6, 5, 6)
    }
    cameraRef.current = camera

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 2.2
    controls.maxDistance = 28
    if (firstPreset) {
      controls.target.set(...firstPreset.target)
    }
    controls.update()
    controls.addEventListener('start', () => {
      animTargetRef.current.active = false
    })
    controlsRef.current = controls

    // Crisp studio lighting
    const ambient = new THREE.AmbientLight('#ffffff', isDark ? 0.65 : 0.85)
    scene.add(ambient)
    const dir1 = new THREE.DirectionalLight('#ffffff', 1.15)
    dir1.position.set(8, 12, 9)
    scene.add(dir1)
    const dir2 = new THREE.DirectionalLight('#818cf8', 0.45)
    dir2.position.set(-8, 6, -6)
    scene.add(dir2)

    const controller = setupScene({ scene, camera, isDark })

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width)
        const h = Math.max(100, entry.contentRect.height)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }
    })
    ro.observe(container)

    let rafId = 0
    let lastTime = performance.now()
    const startTime = lastTime
    const projVec = new THREE.Vector3()

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const elapsed = (now - startTime) / 1000

      if (animTargetRef.current.active) {
        const alpha = Math.min(1, dt * 6.5)
        camera.position.lerp(animTargetRef.current.pos, alpha)
        controls.target.lerp(animTargetRef.current.target, alpha)
        if (
          camera.position.distanceTo(animTargetRef.current.pos) < 0.02 &&
          controls.target.distanceTo(animTargetRef.current.target) < 0.02
        ) {
          camera.position.copy(animTargetRef.current.pos)
          controls.target.copy(animTargetRef.current.target)
          animTargetRef.current.active = false
        }
      }

      controls.update()
      controller?.update?.(dt, elapsed)
      renderer.render(scene, camera)

      // Project 3D label positions directly onto DOM overlay elements (zero React re-renders per frame!)
      const cw = container.clientWidth
      const ch = container.clientHeight
      for (const lbl of labelsRef.current) {
        const el = labelElsRef.current.get(lbl.id)
        if (!el) continue
        projVec.set(lbl.position[0], lbl.position[1], lbl.position[2])
        projVec.project(camera)
        const inFront = projVec.z >= -1 && projVec.z <= 1
        const px = (projVec.x * 0.5 + 0.5) * cw
        const py = (-projVec.y * 0.5 + 0.5) * ch
        const inside = inFront && px >= -20 && px <= cw + 20 && py >= -20 && py <= ch + 20
        if (inside) {
          el.style.opacity = '1'
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -115%)`
        } else {
          el.style.opacity = '0'
        }
      }
    }
    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(rafId)
      ro.disconnect()
      controls.dispose()
      controller?.dispose?.()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry?.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose())
          } else {
            obj.material?.dispose()
          }
        }
      })
      renderer.dispose()
      rendererRef.current = null
      sceneRef.current = null
      cameraRef.current = null
      controlsRef.current = null
    }
  }, [isDark, setupScene])

  const handleExportPng = () => {
    const renderer = rendererRef.current
    const scene = sceneRef.current
    const camera = cameraRef.current
    if (!renderer || !scene || !camera) return
    renderer.render(scene, camera)
    const dataUrl = renderer.domElement.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = filename.endsWith('.png') ? filename : `${filename}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleReset = () => {
    if (presets[0]) applyCameraPreset(presets[0], false)
    onResetState?.()
  }

  return (
    <div className="min-w-0 rounded-xl border border-indigo-500/35 bg-[var(--bg-surface)] shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-[var(--border-subtle)] bg-gradient-to-r from-indigo-500/10 via-violet-500/8 to-transparent">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] break-words flex items-center gap-1.5">
            <Move3d className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>{title}</span>
          </h3>
          {subtitle && (
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{subtitle}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          {headerActions}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-indigo-400 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {ui.resetCamera}
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            {ui.exportPng}
          </button>
        </div>
      </div>

      {/* Camera Presets Strip */}
      {presets.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-1.5 border-b border-[var(--border-subtle)]/70 bg-[var(--bg-surface-alt)]/60 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)]">
              <Camera className="w-3.5 h-3.5 text-indigo-500" />
              {ui.cameraViewsLabel}
            </span>
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyCameraPreset(p, false)}
                className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                  activePreset === p.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-indigo-400'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="text-[10.5px] text-[var(--text-secondary)] hidden sm:inline">
            {ui.dragHint}
          </span>
        </div>
      )}

      {/* WebGL Canvas + Projected HTML Labels Overlay */}
      {webglError ? (
        <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
          {ui.webglFallback}
        </div>
      ) : (
        <div className={`relative w-full ${heightClass} overflow-hidden select-none touch-none`}>
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          {/* Crisp 3D-projected overlay labels */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {labels.map((lbl: ProjectedLabel | Label3D) => (
              <div
                key={lbl.id}
                ref={(el) => {
                  if (el) labelElsRef.current.set(lbl.id, el)
                  else labelElsRef.current.delete(lbl.id)
                }}
                style={{
                  opacity: 0,
                  color: lbl.color,
                  backgroundColor: lbl.bg,
                }}
                className={`absolute top-0 left-0 px-1.5 py-0.5 rounded text-[10.5px] font-mono-code whitespace-nowrap transition-opacity duration-75 shadow-xs ${
                  lbl.emphasis
                    ? 'font-bold ring-1 ring-white/40 text-white'
                    : 'font-semibold bg-[var(--bg-surface)]/85 text-[var(--text-primary)] border border-[var(--border-subtle)]/80 backdrop-blur-[2px]'
                }`}
              >
                {lbl.text}
              </div>
            ))}
          </div>
          <div className="sm:hidden pointer-events-none absolute bottom-1.5 left-2 right-2 text-center">
            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] bg-slate-900/65 text-white/90 backdrop-blur-xs">
              {ui.dragHint}
            </span>
          </div>
        </div>
      )}

      {/* Controls Footer */}
      {footer && (
        <div className="px-3 sm:px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/50 min-w-0">
          {footer}
        </div>
      )}
    </div>
  )
}
