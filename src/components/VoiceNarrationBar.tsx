import {
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sigma,
  Square,
  Volume2,
} from 'lucide-react'
import { useState } from 'react'
import { getUniversityVoiceScript } from '../data/universityVoiceScripts'
import { getVoiceScript } from '../data/voiceScripts'
import { useSpeech } from '../hooks/useSpeech'
import { useI18n } from '../i18n/useI18n'
import type { CurriculumUnit } from '../types/curriculum'
import { MathFormula } from './MathFormula'

type NarrationLevel = 'highschool' | 'university'

interface VoiceNarrationBarProps {
  unit: CurriculumUnit
}

const RATES = [0.85, 1.0, 1.2, 1.4]
const LEVEL_STORAGE_KEY = 'ai_learning_narration_level_v1'

function loadInitialLevel(): NarrationLevel {
  if (typeof window === 'undefined') return 'highschool'
  const saved = window.sessionStorage.getItem(LEVEL_STORAGE_KEY)
  return saved === 'university' ? 'university' : 'highschool'
}

export function VoiceNarrationBar({ unit }: VoiceNarrationBarProps) {
  const { locale, t, packLoading, getUnitLocalized } = useI18n()
  const speech = useSpeech(locale)
  const [level, setLevel] = useState<NarrationLevel>(loadInitialLevel)
  const [expanded, setExpanded] = useState(false)

  const zhHsScript = getVoiceScript(unit)
  const zhUniScript = getUniversityVoiceScript(unit)
  const localized = getUnitLocalized(unit.id)

  const isUni = level === 'university'

  const activeHeadline =
    locale !== 'zh-TW' && localized
      ? isUni
        ? localized.uniHeadline
        : localized.hsHeadline
      : isUni
        ? zhUniScript.headline
        : zhHsScript.headline

  const activeSegments =
    locale !== 'zh-TW' && localized
      ? (isUni ? localized.uni : localized.hs).map((text, idx) => ({
          tag: (isUni ? t.voice.uniTags : t.voice.hsTags)[idx],
          text,
        }))
      : isUni
        ? zhUniScript.segments
        : zhHsScript.segments

  const separator = locale === 'zh-TW' || locale === 'ja' ? '。' : '. '
  const rawSegments = activeSegments.map((s) => `${s.tag}${separator}${s.text}`)

  const handleSwitchLevel = (next: NarrationLevel) => {
    if (next === level) return
    speech.stop()
    setLevel(next)
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(LEVEL_STORAGE_KEY, next)
    }
  }

  const handlePrimaryPlay = () => {
    if (speech.status === 'playing') {
      speech.pause()
    } else if (speech.status === 'paused') {
      speech.resume()
    } else {
      speech.speakSegments(rawSegments, 0)
    }
  }

  const handlePlayFromSegment = (index: number) => {
    speech.speakSegments(rawSegments, index)
  }

  const activeSegment =
    speech.activeIndex >= 0 && speech.activeIndex < activeSegments.length
      ? activeSegments[speech.activeIndex]
      : null

  return (
    <section
      className={`min-w-0 rounded-xl border bg-[var(--bg-surface)] shadow-xs overflow-hidden transition-colors ${
        isUni ? 'border-violet-500/35' : 'border-indigo-500/25'
      }`}
    >
      {/* Main Compact Player Row */}
      <div
        className={`px-3 sm:px-4 py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3 ${
          isUni
            ? 'bg-gradient-to-r from-violet-500/10 via-transparent to-sky-500/10'
            : 'bg-gradient-to-r from-indigo-500/8 via-transparent to-teal-500/8'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            disabled={!speech.supported || packLoading}
            onClick={handlePrimaryPlay}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs transition-all cursor-pointer disabled:opacity-40 ${
              speech.status === 'playing'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : isUni
                  ? 'bg-violet-600 hover:bg-violet-700 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
            title={isUni ? t.voice.uniLabel : t.voice.hsLabel}
          >
            {packLoading ? (
              <Loader2 className="w-4.5 h-4.5 animate-spin" />
            ) : speech.status === 'playing' ? (
              <Pause className="w-4.5 h-4.5 fill-current" />
            ) : (
              <Play className="w-4.5 h-4.5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {/* Dual-Track Level Switcher */}
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleSwitchLevel('highschool')}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    !isUni
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Headphones className="w-3 h-3" />
                  {t.voice.hsLabel}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchLevel('university')}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    isUni
                      ? 'bg-violet-600 text-white shadow-2xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <GraduationCap className="w-3 h-3" />
                  {t.voice.uniLabel}
                </button>
              </div>

              {packLoading ? (
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                  {t.voice.loadingPack}
                </span>
              ) : activeSegment ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <Volume2 className="w-3 h-3 animate-pulse" />
                  {t.voice.speakingPrefix} {speech.activeIndex + 1}/{activeSegments.length}｜{activeSegment.tag}
                </span>
              ) : (
                <span className="text-[11px] text-[var(--text-secondary)]">
                  {isUni ? t.voice.uniSub : t.voice.hsSub}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--text-primary)] font-medium truncate mt-1">
              {activeHeadline}
            </p>
          </div>
        </div>

        {/* Controls: Stop, Replay, Speed, Locale Voice picker, Transcript toggle */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)]/50">
          {speech.status !== 'idle' && (
            <>
              <button
                type="button"
                onClick={() => speech.speakSegments(rawSegments, 0)}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                title={t.voice.replayTitle}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={speech.stop}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                title={t.voice.stop}
              >
                <Square className="w-3 h-3 fill-current" />
                {t.voice.stop}
              </button>
            </>
          )}

          {speech.supported && (
            <select
              aria-label="Speech Speed"
              value={speech.rate}
              onChange={(e) => speech.setRate(Number(e.target.value))}
              className="text-[11px] font-mono-code rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-2 py-1.5 cursor-pointer"
            >
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r.toFixed(2).replace(/\.00$/, '.0')}
                  {t.voice.speedSuffix}
                </option>
              ))}
            </select>
          )}

          {speech.supported && speech.localeVoices.length > 1 && (
            <select
              aria-label="Voice Selection"
              value={speech.selectedVoiceUri}
              onChange={(e) => speech.setSelectedVoiceUri(e.target.value)}
              className="hidden lg:block text-[11px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-2 py-1.5 max-w-[165px] cursor-pointer"
            >
              {speech.localeVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name.replace('Microsoft ', '').replace(' Online (Natural)', ' ★')}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer transition-colors ${
              isUni
                ? 'border-violet-400/50 hover:border-violet-500'
                : 'border-[var(--border-subtle)] hover:border-indigo-400'
            }`}
          >
            {expanded ? t.voice.collapse : isUni ? t.voice.expandUni : t.voice.expandHs}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable 4-Segment Structured Script (+ University Key Math Formula Anchor) */}
      {expanded && (
        <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/45 space-y-3">
          {isUni && (
            <div className="rounded-xl border border-violet-500/25 bg-[var(--bg-surface)] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-700 dark:text-violet-300 shrink-0">
                <Sigma className="w-3.5 h-3.5" />
                {t.voice.uniMathAnchor}
              </span>
              <div className="overflow-x-auto text-xs katex-compact flex-1">
                <MathFormula latex={zhUniScript.mathFocusLatex} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeSegments.map((seg, idx) => {
              const isCurrent = speech.activeIndex === idx && speech.status !== 'idle'
              return (
                <button
                  key={seg.tag}
                  type="button"
                  onClick={() => speech.supported && handlePlayFromSegment(idx)}
                  className={`min-w-0 text-left rounded-xl p-3 border transition-all ${
                    speech.supported ? 'cursor-pointer' : 'cursor-default'
                  } ${
                    isCurrent
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-xs'
                      : isUni
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-violet-400/70'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        isCurrent
                          ? 'bg-emerald-600 text-white'
                          : isUni
                            ? 'bg-violet-500/12 text-violet-700 dark:text-violet-300'
                            : 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {idx + 1}. {seg.tag}
                    </span>
                    {speech.supported && (
                      <span className="text-[10px] text-[var(--text-secondary)]">
                        {isCurrent ? t.voice.speakingNow : t.voice.clickToJump}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed">{seg.text}</p>
                </button>
              )
            })}
          </div>
          {!speech.supported && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300">
              {t.voice.unsupportedNote}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
