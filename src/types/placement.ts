export type PipelineStage =
  | 'eligible'
  | 'applied'
  | 'oa'
  | 'technical'
  | 'offer'

export type PrepCategory = 'DSA' | 'OS' | 'DBMS' | 'System Design'

export type AppView = 'pipeline' | 'deadlines' | 'analytics'

export interface StageConfig {
  id: PipelineStage
  label: string
  shortLabel: string
  dotColor: string
  accentBorder: string
}

export const PIPELINE_STAGES: readonly StageConfig[] = [
  {
    id: 'eligible',
    label: 'Eligible / Open',
    shortLabel: 'Open',
    dotColor: 'bg-zinc-400',
    accentBorder: 'border-zinc-700/80',
  },
  {
    id: 'applied',
    label: 'Applied',
    shortLabel: 'Applied',
    dotColor: 'bg-indigo-400',
    accentBorder: 'border-indigo-500/40',
  },
  {
    id: 'oa',
    label: 'Online Assessment',
    shortLabel: 'OA',
    dotColor: 'bg-amber-400',
    accentBorder: 'border-amber-500/40',
  },
  {
    id: 'technical',
    label: 'Technical Interview',
    shortLabel: 'Tech',
    dotColor: 'bg-sky-400',
    accentBorder: 'border-sky-500/40',
  },
  {
    id: 'offer',
    label: 'HR / Offer',
    shortLabel: 'Offer',
    dotColor: 'bg-emerald-400',
    accentBorder: 'border-emerald-500/40',
  },
] as const

export interface PrepItem {
  id: string
  category: PrepCategory
  title: string
  completed: boolean
}

export interface SeniorQuestion {
  id: string
  round: string
  question: string
  author: string
  year: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
}

export interface RoundDates {
  registrationDeadline: string
  oaDate?: string
  interviewDate?: string
}

export interface Drive {
  id: string
  company: string
  logoInitials: string
  brandHue: string
  role: string
  location: string
  ctcLpa: number
  ctcDisplay: string
  minCgpa: number
  maxBacklogs: number
  stage: PipelineStage
  registrationLink: string
  dates: RoundDates
  skills: string[]
  jdSummary: string
  notes: string
  prepChecklist: PrepItem[]
  seniorQuestions: SeniorQuestion[]
  resumeBullets: string
  createdAt: string
}

export interface StudentProfile {
  name: string
  branch: string
  year: string
  cgpa: number
  activeBacklogs: number
}

export interface ParsedNoticeResult {
  company: string
  role: string
  location: string
  ctcLpa: number
  ctcDisplay: string
  minCgpa: number
  maxBacklogs: number
  registrationDeadline: string
  registrationLink: string
  skills: string[]
  jdSummary: string
  source: 'gemini' | 'fallback'
}

export interface DeadlineEvent {
  id: string
  driveId: string
  company: string
  logoInitials: string
  brandHue: string
  role: string
  stage: PipelineStage
  eventType: 'Registration' | 'Online Assessment' | 'Interview'
  dateIso: string
  eligible: boolean
}
