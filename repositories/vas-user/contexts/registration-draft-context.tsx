'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { RegistrationDraft } from '@/lib/registration-draft'
import {
  loadDraftFromStorage,
  saveDraftToStorage,
} from '@/lib/registration-draft'

type RegistrationDraftContextValue = {
  draft: RegistrationDraft | null
  setDraft: (draft: RegistrationDraft | null) => void
  clearDraft: () => void
}

const RegistrationDraftContext = createContext<RegistrationDraftContextValue | null>(null)

export function RegistrationDraftProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraftState] = useState<RegistrationDraft | null>(null)

  useEffect(() => {
    setDraftState(loadDraftFromStorage())
  }, [])

  useEffect(() => {
    saveDraftToStorage(draft)
  }, [draft])

  const setDraft = useCallback((value: RegistrationDraft | null) => {
    setDraftState(value)
  }, [])

  const clearDraft = useCallback(() => {
    setDraftState(null)
    saveDraftToStorage(null)
  }, [])

  const value: RegistrationDraftContextValue = {
    draft,
    setDraft,
    clearDraft,
  }

  return (
    <RegistrationDraftContext.Provider value={value}>
      {children}
    </RegistrationDraftContext.Provider>
  )
}

export function useRegistrationDraft() {
  const ctx = useContext(RegistrationDraftContext)
  if (!ctx) throw new Error('useRegistrationDraft must be used within RegistrationDraftProvider')
  return ctx
}
