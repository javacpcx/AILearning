import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getLocaleMeta, type Locale } from '../i18n/types'

export type SpeechStatus = 'idle' | 'playing' | 'paused'

function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  return window.speechSynthesis.getVoices()
}

function pickPreferredVoiceForLocale(voices: SpeechSynthesisVoice[], locale: Locale): string {
  if (voices.length === 0) return ''
  const meta = getLocaleMeta(locale)
  const targetBcp = meta.bcp47.toLowerCase()
  const prefix = meta.langPrefix.toLowerCase()

  const scored = voices
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    .map((v) => {
      const lang = v.lang.toLowerCase()
      const name = v.name.toLowerCase()
      let score = 0
      if (lang === targetBcp) score += 120
      else if (locale === 'zh-TW' && (lang.includes('tw') || lang.includes('hant'))) score += 110
      else if (lang.startsWith(prefix)) score += 60

      if (name.includes('natural') || name.includes('online')) score += 45
      if (name.includes('google')) score += 35
      if (locale === 'zh-TW' && (name.includes('hsiaochen') || name.includes('yunjhe'))) score += 30
      if (v.default) score += 5
      return { voice: v, score }
    })
    .sort((a, b) => b.score - a.score)

  return scored[0]?.voice.voiceURI ?? ''
}

export function useSpeech(locale: Locale = 'zh-TW') {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getAvailableVoices())
  const [voiceOverrides, setVoiceOverrides] = useState<Partial<Record<Locale, string>>>({})
  const [rate, setRate] = useState<number>(1.0)
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [activeIndex, setActiveIndex] = useState<number>(-1)

  const sessionRef = useRef<number>(0)
  const rateRef = useRef<number>(rate)

  const meta = getLocaleMeta(locale)

  const localeVoices = useMemo(() => {
    const prefix = meta.langPrefix.toLowerCase()
    const targetBcp = meta.bcp47.toLowerCase()
    return voices
      .filter((v) => v.lang.toLowerCase().startsWith(prefix))
      .sort((a, b) => {
        const aExact = a.lang.toLowerCase() === targetBcp ? 0 : 1
        const bExact = b.lang.toLowerCase() === targetBcp ? 0 : 1
        return aExact - bExact || a.name.localeCompare(b.name)
      })
  }, [voices, meta.langPrefix, meta.bcp47])

  const selectedVoiceUri = useMemo(() => {
    const chosen = voiceOverrides[locale]
    if (chosen && localeVoices.some((v) => v.voiceURI === chosen)) return chosen
    return pickPreferredVoiceForLocale(voices, locale)
  }, [voiceOverrides, locale, localeVoices, voices])

  const setSelectedVoiceUri = useCallback(
    (uri: string) => {
      setVoiceOverrides((prev) => ({ ...prev, [locale]: uri }))
    },
    [locale],
  )

  const voiceUriRef = useRef<string>(selectedVoiceUri)
  const bcpRef = useRef<string>(meta.bcp47)
  const prefixRef = useRef<string>(meta.langPrefix)

  useEffect(() => {
    rateRef.current = rate
  }, [rate])

  useEffect(() => {
    voiceUriRef.current = selectedVoiceUri
    bcpRef.current = meta.bcp47
    prefixRef.current = meta.langPrefix
  }, [selectedVoiceUri, meta.bcp47, meta.langPrefix])

  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const handleVoicesChanged = () => {
      setVoices(synth.getVoices())
    }
    synth.addEventListener('voiceschanged', handleVoicesChanged)
    return () => {
      synth.removeEventListener('voiceschanged', handleVoicesChanged)
    }
  }, [supported])

  const stop = useCallback(() => {
    sessionRef.current += 1
    if (supported) {
      window.speechSynthesis.cancel()
    }
    setStatus('idle')
    setActiveIndex(-1)
  }, [supported])

  const speakSegments = useCallback(
    (segments: string[], startIndex = 0) => {
      if (!supported || segments.length === 0) return
      const synth = window.speechSynthesis
      sessionRef.current += 1
      const mySession = sessionRef.current
      synth.cancel()

      const speakAt = (idx: number) => {
        if (sessionRef.current !== mySession) return
        if (idx >= segments.length) {
          setStatus('idle')
          setActiveIndex(-1)
          return
        }

        const text = segments[idx].trim()
        if (!text) {
          speakAt(idx + 1)
          return
        }

        const utter = new SpeechSynthesisUtterance(text)
        utter.lang = bcpRef.current
        utter.rate = rateRef.current
        const allVoices = synth.getVoices()
        const targetVoice =
          allVoices.find((v) => v.voiceURI === voiceUriRef.current) ??
          allVoices.find((v) => v.lang.toLowerCase() === bcpRef.current.toLowerCase()) ??
          allVoices.find((v) => v.lang.toLowerCase().startsWith(prefixRef.current.toLowerCase()))
        if (targetVoice) {
          utter.voice = targetVoice
          utter.lang = targetVoice.lang
        }

        utter.onstart = () => {
          if (sessionRef.current !== mySession) return
          setStatus('playing')
          setActiveIndex(idx)
        }
        utter.onend = () => {
          if (sessionRef.current !== mySession) return
          speakAt(idx + 1)
        }
        utter.onerror = () => {
          if (sessionRef.current !== mySession) return
          setStatus('idle')
          setActiveIndex(-1)
        }

        setStatus('playing')
        setActiveIndex(idx)
        synth.speak(utter)
      }

      speakAt(Math.max(0, Math.min(startIndex, segments.length - 1)))
    },
    [supported],
  )

  const speakText = useCallback(
    (text: string) => {
      const cleaned = text
        .replace(/\$\$[\s\S]*?\$\$/g, ' ')
        .replace(/\$[^$]+\$/g, ' ')
        .replace(/[#*_`>]/g, '')
        .trim()
      const chunks = cleaned
        .split(/(?<=[。！？.!?])\s+/)
        .map((c) => c.trim())
        .filter(Boolean)
      speakSegments(chunks.length > 0 ? chunks : [cleaned], 0)
    },
    [speakSegments],
  )

  const pause = useCallback(() => {
    if (!supported) return
    window.speechSynthesis.pause()
    setStatus('paused')
  }, [supported])

  const resume = useCallback(() => {
    if (!supported) return
    window.speechSynthesis.resume()
    setStatus('playing')
  }, [supported])

  useEffect(() => {
    return () => {
      sessionRef.current += 1
      if (supported) {
        window.speechSynthesis.cancel()
      }
    }
  }, [supported])

  return {
    supported,
    localeVoices,
    selectedVoiceUri,
    setSelectedVoiceUri,
    rate,
    setRate,
    status,
    activeIndex,
    speakSegments,
    speakText,
    pause,
    resume,
    stop,
  }
}
