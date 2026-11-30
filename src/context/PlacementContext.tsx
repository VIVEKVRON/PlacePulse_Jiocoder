import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import {
  createDefaultPrepChecklist,
  createDemoDrives,
  DEFAULT_STUDENT_PROFILE,
} from '@/data/demoData'
import { getInitials } from '@/lib/eligibility'
import type {
  Drive,
  ParsedNoticeResult,
  PipelineStage,
  SeniorQuestion,
  StudentProfile,
} from '@/types/placement'

const STORAGE_KEY = 'placepulse_workspace_v1'
const STORAGE_VERSION = 1

const BRAND_HUES = [
  'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'bg-sky-500/15 text-sky-300 border-sky-500/30',
  'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'bg-purple-500/15 text-purple-300 border-purple-500/30',
] as const

interface WorkspaceState {
  version: number
  profile: StudentProfile
  drives: Drive[]
}

type WorkspaceAction =
  | { type: 'MOVE_STAGE'; driveId: string; stage: PipelineStage }
  | { type: 'ADD_DRIVE'; drive: Drive }
  | { type: 'DELETE_DRIVE'; driveId: string }
  | { type: 'UPDATE_NOTES'; driveId: string; notes: string }
  | { type: 'TOGGLE_PREP_ITEM'; driveId: string; itemId: string }
  | { type: 'ADD_PREP_ITEM'; driveId: string; category: Drive['prepChecklist'][number]['category']; title: string }
  | { type: 'ADD_SENIOR_QUESTION'; driveId: string; question: SeniorQuestion }
  | { type: 'UPDATE_RESUME_BULLETS'; driveId: string; bullets: string }
  | { type: 'UPDATE_PROFILE'; profile: StudentProfile }
  | { type: 'RESET_DEMO' }

function buildInitialState(): WorkspaceState {
  return {
    version: STORAGE_VERSION,
    profile: DEFAULT_STUDENT_PROFILE,
    drives: createDemoDrives(),
  }
}

function loadPersistedState(): WorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return buildInitialState()
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>
    if (
      parsed.version === STORAGE_VERSION &&
      parsed.profile &&
      Array.isArray(parsed.drives) &&
      parsed.drives.length > 0
    ) {
      return {
        version: STORAGE_VERSION,
        profile: parsed.profile,
        drives: parsed.drives,
      }
    }
  } catch {
    // Corrupted localStorage gracefully falls back to clean demo seed
  }
  return buildInitialState()
}

function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction
): WorkspaceState {
  switch (action.type) {
    case 'MOVE_STAGE':
      return {
        ...state,
        drives: state.drives.map((drive) =>
          drive.id === action.driveId ? { ...drive, stage: action.stage } : drive
        ),
      }
    case 'ADD_DRIVE':
      return {
        ...state,
        drives: [action.drive, ...state.drives],
      }
    case 'DELETE_DRIVE':
      return {
        ...state,
        drives: state.drives.filter((drive) => drive.id !== action.driveId),
      }
    case 'UPDATE_NOTES':
      return {
        ...state,
        drives: state.drives.map((drive) =>
          drive.id === action.driveId ? { ...drive, notes: action.notes } : drive
        ),
      }
    case 'TOGGLE_PREP_ITEM':
      return {
        ...state,
        drives: state.drives.map((drive) => {
          if (drive.id !== action.driveId) return drive
          return {
            ...drive,
            prepChecklist: drive.prepChecklist.map((item) =>
              item.id === action.itemId
                ? { ...item, completed: !item.completed }
                : item
            ),
          }
        }),
      }
    case 'ADD_PREP_ITEM':
      return {
        ...state,
        drives: state.drives.map((drive) => {
          if (drive.id !== action.driveId) return drive
          return {
            ...drive,
            prepChecklist: [
              ...drive.prepChecklist,
              {
                id: `${drive.id}-prep-${Date.now()}`,
                category: action.category,
                title: action.title,
                completed: false,
              },
            ],
          }
        }),
      }
    case 'ADD_SENIOR_QUESTION':
      return {
        ...state,
        drives: state.drives.map((drive) => {
          if (drive.id !== action.driveId) return drive
          return {
            ...drive,
            seniorQuestions: [action.question, ...drive.seniorQuestions],
          }
        }),
      }
    case 'UPDATE_RESUME_BULLETS':
      return {
        ...state,
        drives: state.drives.map((drive) =>
          drive.id === action.driveId
            ? { ...drive, resumeBullets: action.bullets }
            : drive
        ),
      }
    case 'UPDATE_PROFILE':
      return {
        ...state,
        profile: action.profile,
      }
    case 'RESET_DEMO':
      return buildInitialState()
    default:
      return state
  }
}

interface PlacementContextValue {
  profile: StudentProfile
  drives: Drive[]
  moveDriveStage: (driveId: string, stage: PipelineStage) => void
  addDriveFromNotice: (parsed: ParsedNoticeResult) => Drive
  deleteDrive: (driveId: string) => void
  updateDriveNotes: (driveId: string, notes: string) => void
  togglePrepItem: (driveId: string, itemId: string) => void
  addPrepItem: (
    driveId: string,
    category: Drive['prepChecklist'][number]['category'],
    title: string
  ) => void
  addSeniorQuestion: (
    driveId: string,
    question: Omit<SeniorQuestion, 'id'>
  ) => void
  updateResumeBullets: (driveId: string, bullets: string) => void
  updateProfile: (profile: StudentProfile) => void
  resetDemoData: () => void
}

const PlacementContext = createContext<PlacementContextValue | null>(null)

export function PlacementProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    workspaceReducer,
    undefined,
    loadPersistedState
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state])

  const moveDriveStage = useCallback(
    (driveId: string, stage: PipelineStage) => {
      dispatch({ type: 'MOVE_STAGE', driveId, stage })
    },
    []
  )

  const addDriveFromNotice = useCallback(
    (parsed: ParsedNoticeResult): Drive => {
      const id = `drive-${Date.now()}`
      const hue = BRAND_HUES[state.drives.length % BRAND_HUES.length]
      const newDrive: Drive = {
        id,
        company: parsed.company,
        logoInitials: getInitials(parsed.company),
        brandHue: hue,
        role: parsed.role,
        location: parsed.location,
        ctcLpa: parsed.ctcLpa,
        ctcDisplay: parsed.ctcDisplay,
        minCgpa: parsed.minCgpa,
        maxBacklogs: parsed.maxBacklogs,
        stage: 'eligible',
        registrationLink: parsed.registrationLink,
        dates: {
          registrationDeadline: parsed.registrationDeadline,
        },
        skills: parsed.skills,
        jdSummary: parsed.jdSummary,
        notes: `Imported via ${parsed.source === 'gemini' ? 'Gemini AI JD Parser' : 'Smart Notice Parser'}.`,
        prepChecklist: createDefaultPrepChecklist(id),
        seniorQuestions: [],
        resumeBullets: '',
        createdAt: new Date().toISOString(),
      }
      dispatch({ type: 'ADD_DRIVE', drive: newDrive })
      return newDrive
    },
    [state.drives.length]
  )

  const deleteDrive = useCallback((driveId: string) => {
    dispatch({ type: 'DELETE_DRIVE', driveId })
  }, [])

  const updateDriveNotes = useCallback((driveId: string, notes: string) => {
    dispatch({ type: 'UPDATE_NOTES', driveId, notes })
  }, [])

  const togglePrepItem = useCallback((driveId: string, itemId: string) => {
    dispatch({ type: 'TOGGLE_PREP_ITEM', driveId, itemId })
  }, [])

  const addPrepItem = useCallback(
    (
      driveId: string,
      category: Drive['prepChecklist'][number]['category'],
      title: string
    ) => {
      dispatch({ type: 'ADD_PREP_ITEM', driveId, category, title })
    },
    []
  )

  const addSeniorQuestion = useCallback(
    (driveId: string, question: Omit<SeniorQuestion, 'id'>) => {
      dispatch({
        type: 'ADD_SENIOR_QUESTION',
        driveId,
        question: { ...question, id: `sq-${Date.now()}` },
      })
    },
    []
  )

  const updateResumeBullets = useCallback(
    (driveId: string, bullets: string) => {
      dispatch({ type: 'UPDATE_RESUME_BULLETS', driveId, bullets })
    },
    []
  )

  const updateProfile = useCallback((profile: StudentProfile) => {
    dispatch({ type: 'UPDATE_PROFILE', profile })
  }, [])

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY)
    dispatch({ type: 'RESET_DEMO' })
  }, [])

  const value = useMemo<PlacementContextValue>(
    () => ({
      profile: state.profile,
      drives: state.drives,
      moveDriveStage,
      addDriveFromNotice,
      deleteDrive,
      updateDriveNotes,
      togglePrepItem,
      addPrepItem,
      addSeniorQuestion,
      updateResumeBullets,
      updateProfile,
      resetDemoData,
    }),
    [
      state.profile,
      state.drives,
      moveDriveStage,
      addDriveFromNotice,
      deleteDrive,
      updateDriveNotes,
      togglePrepItem,
      addPrepItem,
      addSeniorQuestion,
      updateResumeBullets,
      updateProfile,
      resetDemoData,
    ]
  )

  return (
    <PlacementContext.Provider value={value}>
      {children}
    </PlacementContext.Provider>
  )
}

export function usePlacement(): PlacementContextValue {
  const ctx = useContext(PlacementContext)
  if (!ctx) {
    throw new Error('usePlacement must be used inside PlacementProvider')
  }
  return ctx
}
