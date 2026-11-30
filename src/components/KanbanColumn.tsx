import { useState, type DragEvent } from 'react'
import { AnimatePresence } from 'motion/react'
import { cn } from 'cn'
import { DriveCard } from '@/components/DriveCard'
import type {
  Drive,
  PipelineStage,
  StageConfig,
  StudentProfile,
} from '@/types/placement'

interface KanbanColumnProps {
  stage: StageConfig
  drives: Drive[]
  profile: StudentProfile
  onOpenDrive: (driveId: string) => void
  onMoveStage: (driveId: string, stage: PipelineStage) => void
  onDragStart: (e: DragEvent<HTMLDivElement>, driveId: string) => void
}

export function KanbanColumn({
  stage,
  drives,
  profile,
  onOpenDrive,
  onMoveStage,
  onDragStart,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (!isDragOver) setIsDragOver(true)
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragOver(false)
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragOver(false)
    const driveId = e.dataTransfer.getData('text/plain')
    if (driveId) {
      onMoveStage(driveId, stage.id)
    }
  }

  return (
    <section
      aria-label={stage.label}
      data-testid={`kanban-column-${stage.id}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'flex min-h-[240px] flex-col rounded-xl border border-[#27272A] bg-[#0D0D10] p-3 transition-colors',
        isDragOver && 'border-indigo-500/60 bg-indigo-500/5'
      )}
    >
      {/* Column Header */}
      <div className="mb-3 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn('size-2 shrink-0 rounded-full', stage.dotColor)}
            aria-hidden="true"
          />
          <h2 className="truncate text-xs font-semibold tracking-wide text-zinc-200 uppercase">
            {stage.label}
          </h2>
        </div>
        <span className="shrink-0 rounded-md border border-[#27272A] bg-[#121215] px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-400 tabular-nums">
          {drives.length}
        </span>
      </div>

      {/* Cards Stack */}
      <div className="flex flex-1 flex-col gap-2.5">
        <AnimatePresence initial={false}>
          {drives.map((drive) => (
            <DriveCard
              key={drive.id}
              drive={drive}
              profile={profile}
              onOpen={onOpenDrive}
              onMoveStage={onMoveStage}
              onDragStart={onDragStart}
            />
          ))}
        </AnimatePresence>

        {drives.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[#27272A] px-3 py-8 text-center">
            <p className="text-xs text-zinc-500">
              Drop a drive here or use the card quick-move menu
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
