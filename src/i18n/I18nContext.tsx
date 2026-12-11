import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { EXTRA_UI } from './extraUiStrings'
import { getLocaleMeta, type DetailPack, type LanguagePack, type Locale } from './types'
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

interface CombinedLocaleBundle {
  pack: LanguagePack
  detail: DetailPack
}

const bundleCache: Partial<Record<Locale, CombinedLocaleBundle>> = {}

async function fetchLocaleBundle(locale: Locale): Promise<CombinedLocaleBundle | null> {
  if (locale === 'zh-TW') return null
  if (bundleCache[locale]) return bundleCache[locale] ?? null
  let packMod: { default: LanguagePack }
  let detailMod: { default: DetailPack }
  switch (locale) {
    case 'en':
      ;[packMod, detailMod] = await Promise.all([import('./packs/en'), import('./details/en')])
      break
    case 'ja':
      ;[packMod, detailMod] = await Promise.all([import('./packs/ja'), import('./details/ja')])
      break
    case 'fr':
      ;[packMod, detailMod] = await Promise.all([import('./packs/fr'), import('./details/fr')])
      break
    case 'de':
      ;[packMod, detailMod] = await Promise.all([import('./packs/de'), import('./details/de')])
      break
    case 'ko':
      ;[packMod, detailMod] = await Promise.all([import('./packs/ko'), import('./details/ko')])
      break
  }
  const bundle: CombinedLocaleBundle = { pack: packMod.default, detail: detailMod.default }
  bundleCache[locale] = bundle
  return bundle
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(loadInitialLocale)
  const [loadedBundles, setLoadedBundles] = useState<Partial<Record<Locale, CombinedLocaleBundle>>>(
    () => ({ ...bundleCache }),
  )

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
    if (locale === 'zh-TW' || loadedBundles[locale]) return
    let active = true
    void fetchLocaleBundle(locale).then((b) => {
      if (!active || !b) return
      setLoadedBundles((prev) => ({ ...prev, [locale]: b }))
    })
    return () => {
      active = false
    }
  }, [locale, loadedBundles])

  const bundle = locale === 'zh-TW' ? null : (loadedBundles[locale] ?? null)
  const pack = bundle?.pack ?? null
  const detailPack = bundle?.detail ?? null
  const packLoading = locale !== 'zh-TW' && !bundle

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: UI_STRINGS[locale],
      extra: EXTRA_UI[locale],
      pack,
      detailPack,
      packLoading,
      getUnitLocalized: (unitId: string) => pack?.units[unitId] ?? null,
      getUnitDetail: (unitId: string) => detailPack?.units[unitId] ?? null,
      getGlossaryLocalized: (entryId: string) => detailPack?.glossary[entryId] ?? null,
    }),
    [locale, pack, detailPack, packLoading],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
