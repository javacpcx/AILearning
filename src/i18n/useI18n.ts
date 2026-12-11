import { createContext, useContext } from 'react'
import type { LanguagePack, Locale, LocalizedUnitContent } from './types'
import type { UiStrings } from './uiTranslations'

export interface I18nContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  t: UiStrings
  pack: LanguagePack | null
  packLoading: boolean
  getUnitLocalized: (unitId: string) => LocalizedUnitContent | null
}

export const I18nContext = createContext<I18nContextValue | null>(null)

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
