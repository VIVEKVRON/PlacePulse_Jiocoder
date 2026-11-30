import { useMemo, useState, type DragEvent } from 'react'
import { Filter, Search, Sparkles } from 'lucide-react'
import { cn } from 'cn'
import { KanbanColumn } from '@/components/KanbanColumn'
import { Input } from '@/components/ui/input'
import { usePlacement } from '@/context/PlacementContext'
import { checkEligibility, getDeadlineMeta } from '@/lib/eligibility'
import { PIPELINE_STAGES, type PipelineStage } from '@/types/placement'

interface KanbanBoardProps {
  onOpenDrive: (driveId: string) => void
}

type FilterMode = 'all' | 'eligible' | 'urgent'

export function KanbanBoard({ onOpenDrive }: KanbanBoardProps) {
  const { drives, profile, moveDriveStage } = usePlacement()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterMode, setFilterMode] = useState<FilterMode>('all')

  const filteredDrives = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return drives.filter((drive) => {
      if (query) {
        const matchesText =
          drive.company.toLowerCase().includes(query) ||
          drive.role.toLowerCase().includes(query) ||
          drive.skills.some((s) => s.toLowerCase().includes(query))
        if (!matchesText) return false
      }

      if (filterMode === 'eligible') {
        return checkEligibility(drive, profile).eligible
      }
      if (filterMode === 'urgent') {
        const meta = getDeadlineMeta(
          drive.dates.oaDate ?? drive.dates.registrationDeadline
        )
        return meta.isUrgent && !meta.isExpired
      }
      return true
    })
  }, [drives, profile, searchQuery, filterMode])

  const drivesByStage = useMemo(() => {
    const grouped: Record<PipelineStage, typeof filteredDrives> = {
      eligible: [],
      applied: [],
      oa: [],
      technical: [],
      offer: [],
    }
    for (const drive of filteredDrives) {
      grouped[drive.stage].push(drive)
    }
    return grouped
  }, [filteredDrives])

  function handleDragStart(e: DragEvent<HTMLDivElement>, driveId: string) {
    e.dataTransfer.setData('text/plain', driveId)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div data-testid="pipeline-board-view" className="space-y-4">
      {/* Sub-header toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter company, role, skill..."
              aria-label="Filter drives"
              data-testid="board-search-input"
              className="h-8 border-[#27272A] bg-[#121215] pl-8 text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#121215] p-0.5">
            <Filter className="mx-1.5 size-3 text-zinc-500" aria-hidden="true" />
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'eligible', label: 'Eligible Only' },
                { id: 'urgent', label: '< 48h Urgent' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                data-testid={`board-filter-${option.id}`}
                onClick={() => setFilterMode(option.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  filterMode === option.id
                    ? 'bg-[#1E1E24] text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Sparkles className="size-3.5 text-indigo-400" aria-hidden="true" />
          <span>Drag cards across stages or click any drive for prep &amp; ATS match</span>
        </p>
      </div>

      {/* 5-Column Responsive Kanban Grid */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {PIPELINE_STAGES.map((stage) => (
          <KanbanColumn
            key={stage.id}
            stage={stage}
            drives={drivesByStage[stage.id]}
            profile={profile}
            onOpenDrive={onOpenDrive}
            onMoveStage={moveDriveStage}
            onDragStart={handleDragStart}
          />
        ))}
      </div>
    </div>
  )
}
