import type { DragEvent } from 'react'
import {
  AlertCircle,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  GripVertical,
} from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import {
  checkEligibility,
  getDeadlineMeta,
  getReadinessPercent,
} from '@/lib/eligibility'
import {
  PIPELINE_STAGES,
  type Drive,
  type PipelineStage,
  type StudentProfile,
} from '@/types/placement'

interface DriveCardProps {
  drive: Drive
  profile: StudentProfile
  onOpen: (driveId: string) => void
  onMoveStage: (driveId: string, stage: PipelineStage) => void
  onDragStart: (e: DragEvent<HTMLDivElement>, driveId: string) => void
}

export function DriveCard({
  drive,
  profile,
  onOpen,
  onMoveStage,
  onDragStart,
}: DriveCardProps) {
  const eligibility = checkEligibility(drive, profile)
  const readiness = getReadinessPercent(drive.prepChecklist)
  const primaryDeadline =
    drive.stage === 'oa' && drive.dates.oaDate
      ? drive.dates.oaDate
      : (drive.stage === 'technical' || drive.stage === 'offer') &&
          drive.dates.interviewDate
        ? drive.dates.interviewDate
        : drive.dates.registrationDeadline
  const deadline = getDeadlineMeta(primaryDeadline)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.18 }}
      draggable
      onDragStart={(e) =>
        onDragStart(e as unknown as DragEvent<HTMLDivElement>, drive.id)
      }
      data-testid={`drive-card-${drive.id}`}
      className="group relative rounded-xl border border-[#27272A] bg-[#121215] p-3.5 transition-colors hover:border-zinc-600 hover:bg-[#16161B]"
    >
      {/* Top Row: Company Identity + Quick Move */}
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpen(drive.id)}
          className="flex min-w-0 flex-1 items-start gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
        >
          <div
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold tracking-tight',
              drive.brandHue
            )}
          >
            {drive.logoInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-sm font-semibold text-zinc-50">
                {drive.company}
              </h3>
              <GripVertical
                className="size-3.5 shrink-0 text-zinc-600 opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </div>
            <p className="truncate text-xs text-zinc-400">{drive.role}</p>
          </div>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              data-testid={`quick-move-${drive.id}`}
              aria-label={`Move ${drive.company} stage`}
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <ArrowRightLeft className="size-3.5" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 border-[#27272A] bg-[#121215] text-zinc-200"
          >
            <DropdownMenuLabel className="text-[11px] font-medium text-zinc-400">
              Move to stage
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-[#27272A]" />
            {PIPELINE_STAGES.map((stage) => (
              <DropdownMenuItem
                key={stage.id}
                disabled={stage.id === drive.stage}
                data-testid={`move-${drive.id}-to-${stage.id}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onMoveStage(drive.id, stage.id)
                }}
                className="flex items-center gap-2 text-xs focus:bg-zinc-800 focus:text-zinc-50"
              >
                <span className={cn('size-2 rounded-full', stage.dotColor)} />
                <span>{stage.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Clickable metrics & badges body */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(drive.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(drive.id)
          }
        }}
        className="mt-3 space-y-2.5 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md cursor-pointer"
      >
        {/* CTC + Eligibility Row */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="rounded-md border border-[#27272A] bg-[#09090B] px-2 py-0.5 font-mono text-xs font-medium text-zinc-100 tabular-nums">
            {drive.ctcDisplay}
          </span>

          <Badge
            variant="outline"
            data-testid={`eligibility-badge-${drive.id}`}
            className={cn(
              'gap-1 px-2 py-0.5 text-[11px] font-medium',
              eligibility.eligible
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
            )}
          >
            {eligibility.eligible ? (
              <CheckCircle2 className="size-3" aria-hidden="true" />
            ) : (
              <AlertCircle className="size-3" aria-hidden="true" />
            )}
            <span>
              {eligibility.eligible ? 'Eligible' : 'Ineligible'} ·{' '}
              {drive.minCgpa.toFixed(1)}+
            </span>
          </Badge>
        </div>

        {/* Deadline & Location Row */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate text-zinc-400">{drive.location}</span>
          <span
            data-testid={`deadline-badge-${drive.id}`}
            className={cn(
              'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono font-medium tabular-nums',
              deadline.isExpired
                ? 'border-zinc-700 bg-zinc-800/70 text-zinc-400'
                : deadline.isUrgent
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-[#27272A] bg-[#09090B] text-zinc-300'
            )}
          >
            {deadline.isUrgent && (
              <span
                className="size-1.5 rounded-full bg-amber-400 animate-pulse motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            <Clock className="size-3" aria-hidden="true" />
            <span>{deadline.label}</span>
          </span>
        </div>

        {/* Prep Readiness Progress */}
        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">Prep Readiness</span>
            <span className="font-mono font-medium text-zinc-200 tabular-nums">
              {readiness}%
            </span>
          </div>
          <Progress
            value={readiness}
            aria-label={`${drive.company} prep readiness ${readiness}%`}
            className="h-1.5 bg-[#27272A] [&_[data-slot=progress-indicator]]:bg-indigo-500"
          />
        </div>
      </div>
    </motion.div>
  )
}
