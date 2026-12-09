import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

export function GruLab() {
  // Defaults h_{t-1}=0.50, x_t=0.60 directly inspired by Figure 3 GRU diagram!
  const [hPrev, setHPrev] = useState(0.5)
  const [xCur, setXCur] = useState(0.6)
  const [updateGateZ, setUpdateGateZ] = useState(0.45)
  const [resetGateR, setResetGateR] = useState(0.7)

  const calc = useMemo(() => {
    const hTilde = Math.tanh(0.8 * (resetGateR * hPrev) + 0.9 * xCur)
    const keepOld = (1 - updateGateZ) * hPrev
    const takeNew = updateGateZ * hTilde
    const hNew = keepOld + takeNew
    return { hTilde, keepOld, takeNew, hNew }
  }, [hPrev, xCur, updateGateZ, resetGateR])

  return (
    <SvgExportFrame
      title="門控循環單元（GRU）精簡雙門控插值模擬（還原附圖三數值圖）"
      subtitle="拖動 Update Gate (zₜ) 體驗「保留舊記憶 (1-z)」與「寫入新候選 (z)」的單閥門蹺蹺板插值"
      filename="6.4-gru-gates.svg"
      onReset={() => {
        setHPrev(0.5)
        setXCur(0.6)
        setUpdateGateZ(0.45)
        setResetGateR(0.7)
      }}
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-emerald-600">舊狀態 hₜ₋₁</span>
                <strong>{hPrev.toFixed(2)}</strong>
              </div>
              <input type="range" min={-1} max={1} step={0.05} value={hPrev} onChange={(e) => setHPrev(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-indigo-600">新輸入 xₜ</span>
                <strong>{xCur.toFixed(2)}</strong>
              </div>
              <input type="range" min={-1.2} max={1.2} step={0.05} value={xCur} onChange={(e) => setXCur(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-amber-600">更新門 zₜ</span>
                <strong>{updateGateZ.toFixed(2)}</strong>
              </div>
              <input type="range" min={0} max={1} step={0.02} value={updateGateZ} onChange={(e) => setUpdateGateZ(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-rose-600">重置門 rₜ</span>
                <strong>{resetGateR.toFixed(2)}</strong>
              </div>
              <input type="range" min={0} max={1} step={0.02} value={resetGateR} onChange={(e) => setResetGateR(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`h_t = \underbrace{(1-${updateGateZ.toFixed(2)})(${hPrev.toFixed(2)})}_{${calc.keepOld.toFixed(3)}} + \underbrace{(${updateGateZ.toFixed(2)})(${calc.hTilde.toFixed(3)})}_{${calc.takeNew.toFixed(3)}} = \mathbf{${calc.hNew.toFixed(3)}}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 295" className="w-full h-auto select-none">
          <defs>
            <marker id="gru-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#19946b" />
            </marker>
          </defs>

          <rect x="106" y="24" width="424" height="248" rx="16" fill="var(--bg-surface)" fillOpacity="0.65" stroke="var(--border-subtle)" strokeDasharray="6 4" />

          {/* Previous h_{t-1} */}
          <text x="54" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">Previous hₜ₋₁</text>
          <rect x="20" y="54" width="68" height="36" rx="8" fill="rgba(25,148,107,0.14)" stroke="#19946b" strokeWidth="2.2" />
          <text x="54" y="77" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#19946b" className="mono">
            {hPrev.toFixed(2)}
          </text>

          {/* Top Interpolation Highway: h_{t-1} -> *(1-z) -> (+) -> h_t */}
          <line x1="88" y1="72" x2="296" y2="72" stroke="#19946b" strokeWidth="2.6" />
          <line x1="398" y1="72" x2="462" y2="72" stroke="#19946b" strokeWidth={1.2 + (1 - updateGateZ) * 2.8} />
          <line x1="494" y1="72" x2="546" y2="72" stroke="#19946b" strokeWidth="3" markerEnd="url(#gru-arr)" />

          {/* ×(1-z) Box */}
          <rect x="296" y="48" width="102" height="48" rx="9" fill="rgba(217,119,6,0.14)" stroke="#d97706" strokeWidth="2" />
          <text x="347" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#d97706" className="mono">
            × (1 - z) = {(1 - updateGateZ).toFixed(2)}
          </text>
          <text x="347" y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
            → {calc.keepOld.toFixed(2)}
          </text>

          {/* Reset Gate down branch */}
          <polyline points="148,72 148,184 184,184" fill="none" stroke="#d94848" strokeWidth={1.2 + resetGateR * 2} />
          <rect x="120" y="114" width="56" height="36" rx="7" fill="rgba(217,72,72,0.14)" stroke="#d94848" strokeWidth="1.7" />
          <text x="148" y="130" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d94848">Reset r</text>
          <text x="148" y="144" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-primary)" className="mono">
            {resetGateR.toFixed(2)}
          </text>

          {/* Input x_t */}
          <text x="54" y="218" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">Input xₜ</text>
          <rect x="20" y="226" width="68" height="36" rx="8" fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeWidth="2" />
          <text x="54" y="249" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3b5bdb" className="mono">
            {xCur.toFixed(2)}
          </text>
          <polyline points="88,244 218,244 218,214" fill="none" stroke="#3b5bdb" strokeWidth="2.2" />

          {/* Candidate tanh Box */}
          <rect x="184" y="160" width="84" height="52" rx="9" fill="var(--bg-surface)" stroke="#7c3aed" strokeWidth="2" />
          <text x="226" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7c3aed">tanh 候選 h̃ₜ</text>
          <text x="226" y="201" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)" className="mono">
            {calc.hTilde.toFixed(2)}
          </text>

          {/* ×z Box */}
          <line x1="268" y1="186" x2="310" y2="186" stroke="#7c3aed" strokeWidth="2" />
          <rect x="310" y="162" width="96" height="48" rx="9" fill="rgba(192,38,211,0.14)" stroke="#c026d3" strokeWidth="2" />
          <text x="358" y="182" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#c026d3" className="mono">
            × z = {updateGateZ.toFixed(2)}
          </text>
          <text x="358" y="200" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
            → {calc.takeNew.toFixed(2)}
          </text>

          {/* Merge into (+) */}
          <polyline points="406,186 478,186 478,90" fill="none" stroke="#c026d3" strokeWidth={1.2 + updateGateZ * 2.8} />
          <circle cx="478" cy="72" r="16" fill="#19946b" />
          <text x="478" y="78" textAnchor="middle" fontSize="18" fontWeight="700" fill="#ffffff">+</text>

          {/* Output h_t */}
          <text x="588" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="#19946b">New hₜ</text>
          <rect x="550" y="54" width="76" height="36" rx="8" fill="rgba(25,148,107,0.18)" stroke="#19946b" strokeWidth="2.4" />
          <text x="588" y="77" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#19946b" className="mono">
            {calc.hNew.toFixed(2)}
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
