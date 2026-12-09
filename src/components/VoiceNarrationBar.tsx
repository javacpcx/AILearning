import {
  ChevronDown,
  ChevronUp,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react'
import { useState } from 'react'
import { getVoiceScript } from '../data/voiceScripts'
import { useSpeech } from '../hooks/useSpeech'
import type { CurriculumUnit } from '../types/curriculum'

interface VoiceNarrationBarProps {
  unit: CurriculumUnit
}

const RATES = [0.85, 1.0, 1.2, 1.4]

export function VoiceNarrationBar({ unit }: VoiceNarrationBarProps) {
  const speech = useSpeech()
  const [expanded, setExpanded] = useState(false)
  const script = getVoiceScript(unit)
  const rawSegments = script.segments.map((s) => `${s.tag}。${s.text}`)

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
    speech.activeIndex >= 0 && speech.activeIndex < script.segments.length
      ? script.segments[speech.activeIndex]
      : null

  return (
    <section className="rounded-xl border border-indigo-500/25 bg-[var(--bg-surface)] shadow-xs overflow-hidden">
      {/* Main Compact Player Row */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-indigo-500/8 via-transparent to-teal-500/8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            disabled={!speech.supported}
            onClick={handlePrimaryPlay}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs transition-all cursor-pointer disabled:opacity-40 ${
              speech.status === 'playing'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
            title={
              !speech.supported
                ? '此瀏覽器不支援語音合成，可展開閱讀白話講稿'
                : speech.status === 'playing'
                  ? '暫停語音導讀'
                  : '開始播放高中生白話語音教學'
            }
          >
            {speech.status === 'playing' ? (
              <Pause className="w-4.5 h-4.5 fill-current" />
            ) : (
              <Play className="w-4.5 h-4.5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                <Headphones className="w-3.5 h-3.5" />
                高中生白話語音教學
              </span>
              {activeSegment ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <Volume2 className="w-3 h-3 animate-pulse" />
                  正在解說 {speech.activeIndex + 1}/{script.segments.length}｜{activeSegment.tag}
                </span>
              ) : (
                <span className="text-[11px] text-[var(--text-secondary)]">
                  約 1 分鐘聽懂核心直覺與實驗室玩法
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--text-primary)] font-medium truncate mt-0.5">
              {script.headline}
            </p>
          </div>
        </div>

        {/* Controls: Stop, Replay, Speed, Voice picker, Transcript toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          {speech.status !== 'idle' && (
            <>
              <button
                type="button"
                onClick={() => speech.speakSegments(rawSegments, 0)}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                title="從頭重播"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={speech.stop}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                title="停止播放"
              >
                <Square className="w-3 h-3 fill-current" />
                停止
              </button>
            </>
          )}

          {/* Speed Selector */}
          {speech.supported && (
            <select
              aria-label="語音播放語速"
              value={speech.rate}
              onChange={(e) => speech.setRate(Number(e.target.value))}
              className="text-[11px] font-mono-code rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-2 py-1.5 cursor-pointer"
              title="調整語音播放速度"
            >
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r.toFixed(2).replace(/\.00$/, '.0')}× 語速
                </option>
              ))}
            </select>
          )}

          {/* Chinese Voice Selector (if multiple available) */}
          {speech.supported && speech.zhVoices.length > 1 && (
            <select
              aria-label="選擇繁體中文語音"
              value={speech.selectedVoiceUri}
              onChange={(e) => speech.setSelectedVoiceUri(e.target.value)}
              className="hidden md:block text-[11px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-2 py-1.5 max-w-[165px] cursor-pointer"
              title="切換系統中文人聲"
            >
              {speech.zhVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name.replace('Microsoft ', '').replace(' Online (Natural)', ' ★')}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-400 text-xs font-semibold text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            {expanded ? '收合講稿' : '展開白話講稿'}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Interactive 4-Segment Script (Click any segment to jump & narrate) */}
      {expanded && (
        <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/45 space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {script.segments.map((seg, idx) => {
              const isCurrent = speech.activeIndex === idx && speech.status !== 'idle'
              return (
                <button
                  key={seg.tag}
                  type="button"
                  onClick={() => speech.supported && handlePlayFromSegment(idx)}
                  className={`text-left rounded-xl p-3 border transition-all ${
                    speech.supported ? 'cursor-pointer' : 'cursor-default'
                  } ${
                    isCurrent
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        isCurrent
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {idx + 1}. {seg.tag}
                    </span>
                    {speech.supported && (
                      <span className="text-[10px] text-[var(--text-secondary)]">
                        {isCurrent ? '朗讀中…' : '點此從這段開始聽'}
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
              目前瀏覽器未啟用語音合成 API，您仍可直接閱讀以上 4 段高中生白話導讀講稿。
            </p>
          )}
        </div>
      )}
    </section>
  )
}
