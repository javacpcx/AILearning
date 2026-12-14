import { createContext, useContext } from 'react'
import type { AccessCodeMeta } from '../config/proAccess'

export interface ProAccessContextValue {
  unlocked: boolean
  tier: AccessCodeMeta['tier'] | null
  modalOpen: boolean
  openModal: () => void
  closeModal: () => void
  canAccess3D: (unitId: string) => boolean
  canAccessHandCalc: (unitId: string) => boolean
  unlockWithCode: (code: string) => Promise<boolean>
  lockAgain: () => void
}

export const ProAccessContext = createContext<ProAccessContextValue | null>(null)

export function useProAccess(): ProAccessContextValue {
  const ctx = useContext(ProAccessContext)
  if (!ctx) throw new Error('useProAccess must be used within ProAccessProvider')
  return ctx
}
