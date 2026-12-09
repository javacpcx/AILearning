import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

export function LstmLab() {
  // Default C_{t-1} = 0.96 directly honoring Figure 3 LSTM diagram!
  const [cPrev, setCPrev] = useState(0.96)
  const [forgetGate, setForgetGate] = useState(0.92)
  const [inputGate, setInputGate] = useState(0.25)
  const [candidate, setCandidate] = useState(0.6)
  const [outputGate, setOutputGate] = useState(0.8)

  const calc = useMemo(() => {
    const kept = forgetGate * cPrev
    const written = inputGate * candidate
    const cNew = kept + written
    const tanhC = Math.tanh(cNew)
    const hNew = outputGate * tanhC
    return { kept, written, cNew, tanhC, hNew }
  }, [cPrev, forgetGate, inputGate, candidate, outputGate])

  return (
    <SvgExportFrame
      title="長短期記憶網路（LSTM）微觀門控數值模擬（還原附圖三 Cell State 高速公路）"
      subtitle="拖動 Forget / Input / Output 三道門控閥門（0–1），即時觀察頂部長期記憶輸送帶 Cₜ 如何透過加法更新避免遺忘"
      filename="6.3-lstm-micro-gates.svg"
      onReset={() => {
        setCPrev(0.96)
        setForgetGate(0.92)
        setInputGate(0.25)
        setCandidate(0.6)
        setOutputGate(0.8)
      }}
      footer={
        <div className="space-y-3">
          {/* Quick Pedagogical Presets */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">門控情境：</span>
            {[
              { label: '長期記憶保鮮（附圖三）', v: [0.96, 0.95, 0.1, 0.4, 0.85] },
              { label: '主題切換：清空舊記憶寫新知', v: [0.96, 0.08, 0.92, -0.85, 0.9] },
              { label: '只存不說（封鎖輸出門）', v: [0.96, 0.9, 0.6, 0.8, 0.05] },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setCPrev(p.v[0])
                  setForgetGate(p.v[1])
                  setInputGate(p.v[2])
                  setCandidate(p.v[3])
                  setOutputGate(p.v[4])
                }}
                className="px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-fuchsia-500 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-emerald-600">舊記憶 Cₜ₋₁</span>
                <strong>{cPrev.toFixed(2)}</strong>
              </div>
              <input type="range" min={-1} max={1.5} step={0.02} value={cPrev} onChange={(e) => setCPrev(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-rose-600">遺忘門 fₜ</span>
                <strong>{forgetGate.toFixed(2)}</strong>
              </div>
              <input type="range" min={0} max={1} step={0.02} value={forgetGate} onChange={(e) => setForgetGate(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-indigo-600">輸入門 iₜ</span>
                <strong>{inputGate.toFixed(2)}</strong>
              </div>
              <input type="range" min={0} max={1} step={0.02} value={inputGate} onChange={(e) => setInputGate(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-amber-600">候選值 C̃ₜ</span>
                <strong>{candidate.toFixed(2)}</strong>
              </div>
              <input type="range" min={-1} max={1} step={0.05} value={candidate} onChange={(e) => setCandidate(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-fuchsia-600">輸出門 oₜ</span>
                <strong>{outputGate.toFixed(2)}</strong>
              </div>
              <input type="range" min={0} max={1} step={0.02} value={outputGate} onChange={(e) => setOutputGate(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`C_t = (${forgetGate.toFixed(2)})(${cPrev.toFixed(2)}) + (${inputGate.toFixed(2)})(${candidate.toFixed(2)}) = \mathbf{${calc.cNew.toFixed(3)}},\quad h_t = (${outputGate.toFixed(2)})\tanh(${calc.cNew.toFixed(2)}) = \mathbf{${calc.hNew.toFixed(3)}}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 310" className="w-full h-auto select-none">
          <defs>
            <marker id="lstm-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#19946b" />
            </marker>
            <marker id="lstm-p" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#c026d3" />
            </marker>
          </defs>

          {/* Outer LSTM Cell Boundary */}
          <rect x="94" y="28" width="444" height="252" rx="18" fill="var(--bg-surface)" fillOpacity="0.65" stroke="var(--border-subtle)" strokeWidth="1.6" strokeDasharray="6 4" />

          {/* TOP HIGHWAY: Cell State C_{t-1} -> (x) -> (+) -> C_t */}
          <line x1="86" y1="68" x2="178" y2="68" stroke="#19946b" strokeWidth="3.2" />
          <line x1="210" y1="68" x2="318" y2="68" stroke="#19946b" strokeWidth={1.6 + forgetGate * 2.2} />
          <line x1="350" y1="68" x2="546" y2="68" stroke="#19946b" strokeWidth="3.2" markerEnd="url(#lstm-g)" />

          {/* Prev Cell State Badge (0.96) */}
          <text x="48" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">Cell State</text>
          <rect x="14" y="50" width="72" height="36" rx="8" fill="var(--bg-surface)" stroke="#19946b" strokeWidth="2.2" />
          <text x="50" y="73" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#19946b" className="mono">
            {cPrev.toFixed(2)}
          </text>

          {/* Forget Multiply Operator */}
          <circle cx="194" cy="68" r="16" fill="var(--bg-surface)" stroke="#d94848" strokeWidth="2.2" />
          <text x="194" y="73" textAnchor="middle" fontSize="16" fontWeight="700" fill="#d94848">×</text>
          <text x="262" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#19946b" className="mono">
            保留 {calc.kept.toFixed(2)}
          </text>

          {/* Input Addition Operator */}
          <circle cx="334" cy="68" r="16" fill="var(--bg-surface)" stroke="#19946b" strokeWidth="2.2" />
          <text x="334" y="74" textAnchor="middle" fontSize="17" fontWeight="700" fill="#19946b">+</text>

          {/* New Cell State Badge */}
          <text x="588" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#19946b">New Cell Cₜ</text>
          <rect x="550" y="50" width="76" height="36" rx="8" fill="rgba(25,148,107,0.14)" stroke="#19946b" strokeWidth="2.2" />
          <text x="588" y="73" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#19946b" className="mono">
            {calc.cNew.toFixed(2)}
          </text>

          {/* Forget Gate Vertical Branch */}
          <line x1="194" y1="184" x2="194" y2="86" stroke="#d94848" strokeWidth={1.2 + forgetGate * 2.2} />
          <rect x="148" y="184" width="92" height="52" rx="9" fill="rgba(217,72,72,0.12)" stroke="#d94848" strokeWidth="1.8" />
          <text x="194" y="204" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#d94848">Forget 遺忘門</text>
          <text x="194" y="224" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--text-primary)" className="mono">
            fₜ = {forgetGate.toFixed(2)}
          </text>

          {/* Input Gate + Candidate tanh Branch */}
          <circle cx="334" cy="144" r="14" fill="var(--bg-surface)" stroke="#3b5bdb" strokeWidth="2" />
          <text x="334" y="149" textAnchor="middle" fontSize="15" fontWeight="700" fill="#3b5bdb">×</text>
          <line x1="334" y1="130" x2="334" y2="86" stroke="#3b5bdb" strokeWidth={1.2 + inputGate * 2.2} />
          <text x="372" y="114" fontSize="9.5" fontWeight="700" fill="#3b5bdb" className="mono">
            +{calc.written.toFixed(2)}
          </text>

          <line x1="296" y1="192" x2="324" y2="154" stroke="#3b5bdb" strokeWidth="1.8" />
          <line x1="376" y1="192" x2="344" y2="154" stroke="#d97706" strokeWidth="1.8" />

          <rect x="256" y="192" width="76" height="48" rx="8" fill="rgba(59,91,219,0.12)" stroke="#3b5bdb" strokeWidth="1.7" />
          <text x="294" y="211" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3b5bdb">Input 門</text>
          <text x="294" y="229" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)" className="mono">
            iₜ={inputGate.toFixed(2)}
          </text>

          <rect x="342" y="192" width="76" height="48" rx="8" fill="rgba(217,119,6,0.12)" stroke="#d97706" strokeWidth="1.7" />
          <text x="380" y="211" textAnchor="middle" fontSize="10" fontWeight="700" fill="#d97706">tanh 候選</text>
          <text x="380" y="229" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)" className="mono">
            C̃={candidate.toFixed(2)}
          </text>

          {/* Output Gate Branch */}
          <polyline points="484,68 484,112" fill="none" stroke="#19946b" strokeWidth="2" />
          <rect x="454" y="112" width="60" height="28" rx="14" fill="var(--bg-surface)" stroke="#19946b" strokeWidth="1.8" />
          <text x="484" y="130" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#19946b" className="mono">
            tanh={calc.tanhC.toFixed(2)}
          </text>
          <line x1="484" y1="140" x2="484" y2="164" stroke="#19946b" strokeWidth="1.8" />

          <circle cx="484" cy="180" r="14" fill="var(--bg-surface)" stroke="#c026d3" strokeWidth="2.2" />
          <text x="484" y="185" textAnchor="middle" fontSize="15" fontWeight="700" fill="#c026d3">×</text>

          <rect x="436" y="216" width="96" height="44" rx="8" fill="rgba(192,38,211,0.12)" stroke="#c026d3" strokeWidth="1.8" />
          <text x="484" y="234" textAnchor="middle" fontSize="10" fontWeight="700" fill="#c026d3">Output 輸出門</text>
          <text x="484" y="250" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)" className="mono">
            oₜ = {outputGate.toFixed(2)}
          </text>
          <line x1="484" y1="216" x2="484" y2="195" stroke="#c026d3" strokeWidth="1.8" />

          {/* Final Hidden Output h_t */}
          <line x1="498" y1="180" x2="546" y2="180" stroke="#c026d3" strokeWidth="2.6" markerEnd="url(#lstm-p)" />
          <text x="588" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#c026d3">Hidden hₜ</text>
          <rect x="550" y="162" width="76" height="36" rx="8" fill="rgba(192,38,211,0.14)" stroke="#c026d3" strokeWidth="2.2" />
          <text x="588" y="185" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#c026d3" className="mono">
            {calc.hNew.toFixed(2)}
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
