import type { ComponentType } from 'react'

export type ExperimentId =
  | 'newtons-rings'
  | 'optical-fibre-na'
  | 'pn-junction-diode'
  | 'plancks-constant'
  | 'thermistor-characteristics'
  | 'polarimeter-specific-rotation'
  | 'semiconductor-energy-gap'
  | 'laser-diffraction-grating'

export type ExperimentCategory = 'Optics' | 'Semiconductors' | 'Modern Physics' | 'Thermal Physics'

export type ExperimentStatus = 'ready' | 'upcoming'

export type LabMode = 'guided' | 'free'

export type ExperimentTabId =
  | 'workbench'
  | 'observations'
  | 'analysis'
  | 'theory'
  | 'viva'

export interface ModelAssumption {
  id: string
  title: string
  statement: string
  impact: string
}

export interface GuidedStep {
  id: string
  title: string
  instruction: string
  hint: string
  recommendedAction?: string
}

export interface VivaQuestion {
  id: string
  question: string
  answer: string
  concept: string
  difficulty: 'Core' | 'Intermediate' | 'Conceptual'
}

export interface ExperimentMetadata {
  id: ExperimentId
  code: string
  number: number
  title: string
  shortTitle: string
  category: ExperimentCategory
  status: ExperimentStatus
  durationMinutes: number
  aim: string
  keyFormula: string
  primaryUnits: string[]
  apparatus: string[]
  syllabusUnit: string
}

export interface ExperimentComponentProps {
  onBack: () => void
  metadata: ExperimentMetadata
}

export interface ExperimentModule {
  metadata: ExperimentMetadata
  Component?: ComponentType<ExperimentComponentProps>
}
