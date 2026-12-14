import { type ReactNode, useCallback, useMemo, useState } from 'react'
import {
  type AccessCodeMeta,
  isFreePreview3D,
  isFreePreviewHandCalc,
  PRO_LOCK_ENABLED,
  verifyAccessCode,
} from '../config/proAccess'
import { ProAccessContext, type ProAccessContextValue } from './useProAccess'

const PRO_STORAGE_KEY = 'ai_learning_pro_unlocked_v1'

interface StoredProState {
  unlocked: boolean
  tier: AccessCodeMeta['tier'] | null
}

function loadStoredProState(): StoredProState {
  if (!PRO_LOCK_ENABLED) return { unlocked: true, tier: 'student' }
  if (typeof window === 'undefined') return { unlocked: false, tier: null }
  try {
    const raw = window.localStorage.getItem(PRO_STORAGE_KEY)
    if (!raw) return { unlocked: false, tier: null }
    const parsed = JSON.parse(raw) as Partial<StoredProState>
    if (parsed.unlocked) {
      return { unlocked: true, tier: parsed.tier ?? 'student' }
    }
  } catch {
    // ignore storage errors
  }
  return { unlocked: false, tier: null }
}

export function ProAccessProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredProState>(loadStoredProState)
  const [modalOpen, setModalOpen] = useState(false)

  const unlockWithCode = useCallback(async (code: string): Promise<boolean> => {
    const res = await verifyAccessCode(code)
    if (!res.valid) return false
    const next: StoredProState = { unlocked: true, tier: res.tier ?? 'student' }
    setState(next)
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore quota errors
      }
    }
    return true
  }, [])

  const lockAgain = useCallback(() => {
    setState({ unlocked: false, tier: null })
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(PRO_STORAGE_KEY)
    }
  }, [])

  const canAccess3D = useCallback(
    (unitId: string) => {
      if (isFreePreview3D(unitId)) return true
      return state.unlocked
    },
    [state.unlocked],
  )

  const canAccessHandCalc = useCallback(
    (unitId: string) => {
      if (isFreePreviewHandCalc(unitId)) return true
      return state.unlocked
    },
    [state.unlocked],
  )

  const value = useMemo<ProAccessContextValue>(
    () => ({
      unlocked: state.unlocked,
      tier: state.tier,
      modalOpen,
      openModal: () => setModalOpen(true),
      closeModal: () => setModalOpen(false),
      canAccess3D,
      canAccessHandCalc,
      unlockWithCode,
      lockAgain,
    }),
    [state.unlocked, state.tier, modalOpen, canAccess3D, canAccessHandCalc, unlockWithCode, lockAgain],
  )

  return <ProAccessContext.Provider value={value}>{children}</ProAccessContext.Provider>
}
