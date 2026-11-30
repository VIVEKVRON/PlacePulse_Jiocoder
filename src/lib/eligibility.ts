import type { Drive, PrepItem, StudentProfile } from '@/types/placement'

export interface EligibilityStatus {
  eligible: boolean
  reason: string
}

export interface DeadlineMeta {
  label: string
  hoursRemaining: number
  isUrgent: boolean
  isExpired: boolean
}

export function checkEligibility(
  drive: Pick<Drive, 'minCgpa' | 'maxBacklogs'>,
  profile: Pick<StudentProfile, 'cgpa' | 'activeBacklogs'>
): EligibilityStatus {
  if (profile.cgpa < drive.minCgpa) {
    return {
      eligible: false,
      reason: `Requires ${drive.minCgpa.toFixed(1)} CGPA (yours: ${profile.cgpa.toFixed(1)})`,
    }
  }
  if (profile.activeBacklogs > drive.maxBacklogs) {
    return {
      eligible: false,
      reason: `Max ${drive.maxBacklogs} backlog(s) allowed (yours: ${profile.activeBacklogs})`,
    }
  }
  return {
    eligible: true,
    reason: `Meets ${drive.minCgpa.toFixed(1)} CGPA & ${drive.maxBacklogs} backlog cutoff`,
  }
}

export function getReadinessPercent(checklist: readonly PrepItem[]): number {
  if (checklist.length === 0) return 0
  const completedCount = checklist.filter((item) => item.completed).length
  return Math.round((completedCount / checklist.length) * 100)
}

export function getDeadlineMeta(
  isoDate: string,
  nowMs: number = Date.now()
): DeadlineMeta {
  const targetMs = new Date(isoDate).getTime()
  if (Number.isNaN(targetMs)) {
    return {
      label: 'TBD',
      hoursRemaining: 999,
      isUrgent: false,
      isExpired: false,
    }
  }

  const diffMs = targetMs - nowMs
  const hoursRemaining = diffMs / (1000 * 60 * 60)

  if (hoursRemaining <= 0) {
    return {
      label: 'Closed',
      hoursRemaining,
      isUrgent: false,
      isExpired: true,
    }
  }

  if (hoursRemaining < 1) {
    const mins = Math.max(1, Math.round(diffMs / (1000 * 60)))
    return {
      label: `${mins}m left`,
      hoursRemaining,
      isUrgent: true,
      isExpired: false,
    }
  }

  if (hoursRemaining < 48) {
    const wholeHours = Math.floor(hoursRemaining)
    return {
      label: `${wholeHours}h left`,
      hoursRemaining,
      isUrgent: true,
      isExpired: false,
    }
  }

  const days = Math.round(hoursRemaining / 24)
  return {
    label: `${days}d left`,
    hoursRemaining,
    isUrgent: false,
    isExpired: false,
  }
}

export function formatShortDateTime(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Date TBD'
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function getInitials(company: string): string {
  const words = company
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return 'CP'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[1][0]}`.toUpperCase()
}
