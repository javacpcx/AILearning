import {
  BookOpen,
  CheckCircle2,
  Coffee,
  ExternalLink,
  GraduationCap,
  KeyRound,
  Lock,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useProAccess } from '../contexts/useProAccess'
import { PRO_UI } from '../i18n/proUiStrings'
import { useI18n } from '../i18n/useI18n'

export function ProUnlockModal() {
  const { locale } = useI18n()
  const ui = PRO_UI[locale].modal
  const { unlocked, tier, modalOpen, closeModal, unlockWithCode, lockAgain } = useProAccess()

  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [justUnlocked, setJustUnlocked] = useState(false)

  if (!modalOpen) return null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(false)
    const ok = await unlockWithCode(code)
    if (ok) {
      setJustUnlocked(true)
      setCode('')
    } else {
      setError(true)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={closeModal}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top gradient bar */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              3D Advanced Edition
            </div>
            <h2 className="text-base sm:text-lg font-bold leading-snug">{ui.title}</h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            aria-label={ui.closeBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm">
          <p className="text-[var(--text-secondary)] leading-relaxed">{ui.desc}</p>

          {unlocked ? (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{justUnlocked ? ui.unlockedSuccess : ui.unlockedStatusTitle}</span>
                </div>
                {tier && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white shrink-0">
                    {ui.tierLabels[tier]}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{ui.unlockedStatusDesc}</p>
              <div className="pt-1 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setJustUnlocked(false)
                    lockAgain()
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {ui.lockAgainBtn}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                >
                  {ui.closeBtn}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-500" />
                  {ui.inputLabel}
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value)
                      setError(false)
                    }}
                    placeholder={ui.inputPlaceholder}
                    autoFocus
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm font-mono-code uppercase tracking-wider text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer shrink-0 transition-colors"
                  >
                    <Unlock className="w-4 h-4" />
                    {ui.submitBtn}
                  </button>
                </div>
              </label>
              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {ui.invalidCode}
                </p>
              )}
            </form>
          )}

          {/* How to get an access code */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/70 p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-[var(--text-primary)]">{ui.waysTitle}</div>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              <li className="flex items-start gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>{ui.wayStudent}</span>
              </li>
              <li className="flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                <span>{ui.wayReader}</span>
              </li>
              <li className="flex items-start gap-2">
                <Coffee className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{ui.waySponsor}</span>
              </li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://buymeacoffee.com/javacpc3"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FFDD00] hover:bg-[#f5d300] text-slate-900 shadow-xs transition-colors"
              >
                <Coffee className="w-3.5 h-3.5" />
                {ui.coffeeBtn}
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
              <a
                href="https://revgenai.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors"
              >
                {ui.courseBtn}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
