import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type SpeechStatus = 'idle' | 'playing' | 'paused'

function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  return window.speechSynthesis.getVoices()
}

function pickPreferredZhVoice(voices: SpeechSynthesisVoice[]): string {
  if (voices.length === 0) return ''
  // Priority: zh-TW Natural/Online (Microsoft HsiaoChen / Google 國語) -> any zh-TW -> any zh
  const scored = voices
    .filter((v) => v.lang.toLowerCase().startsWith('zh'))
    .map((v) => {
      const lang = v.lang.toLowerCase()
      const name = v.name.toLowerCase()
      let score = 0
      if (lang.includes('tw') || lang.includes('hant')) score += 100
      if (name.includes('hsiaochen') || name.includes('yunjhe') || name.includes('natural')) score += 50
      if (name.includes('google') && (lang.includes('tw') || name.includes('國語'))) score += 40
      if (name.includes('online')) score += 20
      if (v.default) score += 5
      return { voice: v, score }
    })
    .sort((a, b) => b.score - a.score)

  return scored[0]?.voice.voiceURI ?? ''
}

export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getAvailableVoices())
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>(() =>
    pickPreferredZhVoice(getAvailableVoices()),
  )
  const [rate, setRate] = useState<number>(1.0)
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [activeIndex, setActiveIndex] = useState<number>(-1)

  const sessionRef = useRef<number>(0)
  const rateRef = useRef<number>(rate)
  const voiceUriRef = useRef<string>(selectedVoiceUri)

  useEffect(() => {
    rateRef.current = rate
  }, [rate])

  useEffect(() => {
    voiceUriRef.current = selectedVoiceUri
  }, [selectedVoiceUri])

  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const handleVoicesChanged = () => {
      const loaded = synth.getVoices()
      setVoices(loaded)
      setSelectedVoiceUri((prev) => {
        if (prev && loaded.some((v) => v.voiceURI === prev)) return prev
        return pickPreferredZhVoice(loaded)
      })
    }
    synth.addEventListener('voiceschanged', handleVoicesChanged)
    return () => {
      synth.removeEventListener('voiceschanged', handleVoicesChanged)
    }
  }, [supported])

  const zhVoices = useMemo(
    () =>
      voices
        .filter((v) => v.lang.toLowerCase().startsWith('zh'))
        .sort((a, b) => {
          const aTw = a.lang.toLowerCase().includes('tw') ? 0 : 1
          const bTw = b.lang.toLowerCase().includes('tw') ? 0 : 1
          return aTw - bTw || a.name.localeCompare(b.name)
        }),
    [voices],
  )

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
        utter.lang = 'zh-TW'
        utter.rate = rateRef.current
        const allVoices = synth.getVoices()
        const targetVoice =
          allVoices.find((v) => v.voiceURI === voiceUriRef.current) ??
          allVoices.find((v) => v.lang.toLowerCase().includes('tw')) ??
          allVoices.find((v) => v.lang.toLowerCase().startsWith('zh'))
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
        .replace(/\$\$[\s\S]*?\$\$/g, ' 數學公式 ')
        .replace(/\$[^$]+\$/g, ' 符號 ')
        .replace(/[#*_`>]/g, '')
        .trim()
      const chunks = cleaned
        .split(/(?<=[。！？!?])\s*/)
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
    zhVoices,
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
