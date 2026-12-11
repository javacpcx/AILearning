import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { getLocaleMeta, type LanguagePack, type Locale } from './types'
import { UI_STRINGS } from './uiTranslations'
import { I18nContext, type I18nContextValue } from './useI18n'

const LOCALE_STORAGE_KEY = 'ai_learning_locale_v1'

const VALID_LOCALES: Locale[] = ['zh-TW', 'en', 'ja', 'fr', 'de', 'ko']

function loadInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'zh-TW'
  const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
  if (saved && VALID_LOCALES.includes(saved as Locale)) {
    return saved as Locale
  }
  return 'zh-TW'
}

const packCache: Partial<Record<Locale, LanguagePack>> = {}

async function fetchLanguagePack(locale: Locale): Promise<LanguagePack | null> {
  if (locale === 'zh-TW') return null
  if (packCache[locale]) return packCache[locale] ?? null
  let mod: { default: LanguagePack }
  switch (locale) {
    case 'en':
      mod = await import('./packs/en')
      break
    case 'ja':
      mod = await import('./packs/ja')
      break
    case 'fr':
      mod = await import('./packs/fr')
      break
    case 'de':
      mod = await import('./packs/de')
      break
    case 'ko':
      mod = await import('./packs/ko')
      break
  }
  packCache[locale] = mod.default
  return mod.default
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(loadInitialLocale)
  const [loadedPacks, setLoadedPacks] = useState<Partial<Record<Locale, LanguagePack>>>(() => ({
    ...packCache,
  }))

  const setLocale = (next: Locale) => {
    setLocaleState(next)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
    }
  }

  useEffect(() => {
    document.documentElement.lang = getLocaleMeta(locale).bcp47
  }, [locale])

  useEffect(() => {
    if (locale === 'zh-TW' || loadedPacks[locale]) return
    let active = true
    void fetchLanguagePack(locale).then((p) => {
      if (!active || !p) return
      setLoadedPacks((prev) => ({ ...prev, [locale]: p }))
    })
    return () => {
      active = false
    }
  }, [locale, loadedPacks])

  const pack = locale === 'zh-TW' ? null : (loadedPacks[locale] ?? null)
  const packLoading = locale !== 'zh-TW' && !pack

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: UI_STRINGS[locale],
      pack,
      packLoading,
      getUnitLocalized: (unitId: string) => pack?.units[unitId] ?? null,
    }),
    [locale, pack, packLoading],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
