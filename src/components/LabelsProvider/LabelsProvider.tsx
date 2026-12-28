import React, { useMemo, type ReactNode } from 'react'
import { DEFAULT_LABELS, type Labels } from './labels'
import { LabelsContext } from './use-labels'

export interface LabelsProviderProps {
  /** Translations for any of the components' own text; the rest stay English. */
  labels: Partial<Labels>
  children: ReactNode
}

/**
 * Sets the text the components write themselves (Close, Search, Select All, …) for everything
 * inside it, e.g. in the app's language. A component's own label prop still wins.
 */
export function LabelsProvider({ labels, children }: LabelsProviderProps) {
  const value = useMemo(() => ({ ...DEFAULT_LABELS, ...labels }), [labels])
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
}
