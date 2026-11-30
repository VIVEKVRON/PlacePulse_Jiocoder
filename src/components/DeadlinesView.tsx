import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
} from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { usePlacement } from '@/context/PlacementContext'
import {
  checkEligibility,
  formatShortDateTime,
  getDeadlineMeta,
} from '@/lib/eligibility'
import type { DeadlineEvent } from '@/types/placement'

interface DeadlinesViewProps {
  onOpenDrive: (driveId: string) => void
}

type UrgencyFilter = '48h' | 'week' | 'all'

export function DeadlinesView({ onOpenDrive }: DeadlinesViewProps) {
  const { drives, profile } = usePlacement()
  const [filter, setFilter] = useState<UrgencyFilter>('all')
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000)
    return () => window.clearInterval(id)
  }, [])

  const allEvents = useMemo<DeadlineEvent[]>(() => {
    const events: DeadlineEvent[] = []
    for (const drive of drives) {
      const eligible = checkEligibility(drive, profile).eligible
      events.push({
        id: `${drive.id}-reg`,
        driveId: drive.id,
        company: drive.company,
        logoInitials: drive.logoInitials,
        brandHue: drive.brandHue,
        role: drive.role,
        stage: drive.stage,
        eventType: 'Registration',
        dateIso: drive.dates.registrationDeadline,
        eligible,
      })
      if (drive.dates.oaDate) {
        events.push({
          id: `${drive.id}-oa`,
          driveId: drive.id,
          company: drive.company,
          logoInitials: drive.logoInitials,
          brandHue: drive.brandHue,
          role: drive.role,
          stage: drive.stage,
          eventType: 'Online Assessment',
          dateIso: drive.dates.oaDate,
          eligible,
        })
      }
      if (drive.dates.interviewDate) {
        events.push({
          id: `${drive.id}-int`,
          driveId: drive.id,
          company: drive.company,
          logoInitials: drive.logoInitials,
          brandHue: drive.brandHue,
          role: drive.role,
          stage: drive.stage,
          eventType: 'Interview',
          dateIso: drive.dates.interviewDate,
          eligible,
        })
      }
    }

    return events.sort(
      (a, b) => new Date(a.dateIso).getTime() - new Date(b.dateIso).getTime()
    )
  }, [drives, profile])

  const counts = useMemo(() => {
    let in48h = 0
    let inWeek = 0
    for (const ev of allEvents) {
      const meta = getDeadlineMeta(ev.dateIso, nowMs)
      if (!meta.isExpired && meta.hoursRemaining <= 48) in48h += 1
      if (!meta.isExpired && meta.hoursRemaining <= 168) inWeek += 1
    }
    return { in48h, inWeek, all: allEvents.length }
  }, [allEvents, nowMs])

  const visibleEvents = useMemo(() => {
    return allEvents.filter((ev) => {
      const meta = getDeadlineMeta(ev.dateIso, nowMs)
      if (filter === '48h') {
        return !meta.isExpired && meta.hoursRemaining <= 48
      }
      if (filter === 'week') {
        return !meta.isExpired && meta.hoursRemaining <= 168
      }
      return true
    })
  }, [allEvents, filter, nowMs])

  return (
    <div data-testid="deadlines-view" className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-50">
            Deadlines &amp; Assessment Timeline
          </h1>
          <p className="text-xs text-zinc-400">
            Chronological schedule of registrations, OAs, and upcoming interview rounds
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#121215] p-1">
          {(
            [
              { id: '48h', label: 'Next 48 Hours', count: counts.in48h },
              { id: 'week', label: 'This Week', count: counts.inWeek },
              { id: 'all', label: 'All', count: counts.all },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-testid={`deadline-filter-${tab.id}`}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                filter === tab.id
                  ? 'bg-[#1E1E24] text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              <span>{tab.label}</span>
              <span className="rounded bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 tabular-nums">
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {visibleEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#27272A] bg-[#121215] p-10 text-center">
            <CalendarClock
              className="mx-auto size-7 text-zinc-500"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-medium text-zinc-300">
              No milestones in this window
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Switch to &ldquo;This Week&rdquo; or &ldquo;All&rdquo; to inspect later drives.
            </p>
          </div>
        ) : (
          visibleEvents.map((ev) => {
            const meta = getDeadlineMeta(ev.dateIso)
            return (
              <button
                key={ev.id}
                type="button"
                data-testid={`deadline-item-${ev.id}`}
                onClick={() => onOpenDrive(ev.driveId)}
                className={cn(
                  'group flex w-full flex-col gap-3 rounded-xl border border-[#27272A] bg-[#121215] p-4 text-left transition-colors hover:border-zinc-600 hover:bg-[#16161B] sm:flex-row sm:items-center sm:justify-between',
                  meta.isExpired && 'opacity-65'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold',
                      ev.brandHue
                    )}
                  >
                    {ev.logoInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-50">
                        {ev.company}
                      </span>
                      <Badge
                        variant="outline"
                        className={cn(
                          'text-[10px]',
                          ev.eventType === 'Online Assessment'
                            ? 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                            : ev.eventType === 'Interview'
                              ? 'border-sky-500/35 bg-sky-500/10 text-sky-300'
                              : 'border-indigo-500/35 bg-indigo-500/10 text-indigo-300'
                        )}
                      >
                        {ev.eventType}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={cn(
                          'gap-1 text-[10px]',
                          ev.eligible
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                        )}
                      >
                        {ev.eligible ? (
                          <CheckCircle2 className="size-2.5" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="size-2.5" aria-hidden="true" />
                        )}
                        <span>{ev.eligible ? 'Eligible' : 'Ineligible'}</span>
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">
                      {ev.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xs font-medium text-zinc-200 tabular-nums">
                      {formatShortDateTime(ev.dateIso)}
                    </p>
                    <p
                      className={cn(
                        'mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] tabular-nums',
                        meta.isExpired
                          ? 'text-zinc-500'
                          : meta.isUrgent
                            ? 'text-amber-300'
                            : 'text-zinc-400'
                      )}
                    >
                      {meta.isUrgent && (
                        <span
                          className="size-1.5 rounded-full bg-amber-400 animate-pulse motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                      )}
                      <Clock className="size-3" aria-hidden="true" />
                      <span>{meta.label}</span>
                    </p>
                  </div>
                  <ChevronRight
                    className="size-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-300"
                    aria-hidden="true"
                  />
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
