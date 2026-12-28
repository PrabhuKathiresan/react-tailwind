import { createContext, useContext } from 'react'
import { DEFAULT_LABELS, type Labels } from './labels'

export const LabelsContext = createContext<Labels>(DEFAULT_LABELS)

/** The components' text in effect: `LabelsProvider`'s, else English. */
export const useLabels = () => useContext(LabelsContext)
