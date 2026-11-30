import {
  Activity,
  BarChart3,
  CalendarClock,
  Command,
  Kanban,
  Plus,
  Settings,
} from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { usePlacement } from '@/context/PlacementContext'
import type { AppView } from '@/types/placement'

interface HeaderProps {
  activeView: AppView
  onSelectView: (view: AppView) => void
  onOpenParser: () => void
  onOpenCommandPalette: () => void
  onOpenSettings: () => void
}

const NAV_ITEMS: Array<{
  id: AppView
  label: string
  icon: typeof Kanban
}> = [
  { id: 'pipeline', label: 'Pipeline', icon: Kanban },
  { id: 'deadlines', label: 'Deadlines', icon: CalendarClock },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

export function Header({
  activeView,
  onSelectView,
  onOpenParser,
  onOpenCommandPalette,
  onOpenSettings,
}: HeaderProps) {
  const { profile, drives } = usePlacement()

  return (
    <header
      data-testid="app-header"
      className="sticky top-0 z-40 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Brand & Student Context */}
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg border border-indigo-500/40 bg-indigo-500/15 text-indigo-400">
            <Activity className="size-4" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-zinc-50">
                PlacePulse
              </span>
              <span className="hidden rounded-md border border-[#27272A] bg-[#121215] px-1.5 py-0.5 font-mono text-[11px] text-zinc-400 sm:inline-block">
                {drives.length} drives
              </span>
            </div>
            <p className="hidden text-xs text-zinc-400 md:block tabular-nums">
              {profile.year} · B.E. CSE ·{' '}
              <span className="font-mono text-zinc-200">
                {profile.cgpa.toFixed(1)} CGPA
              </span>{' '}
              · {profile.activeBacklogs} Backlogs
            </p>
          </div>
        </div>

        {/* Center: View Tabs with Motion shared layoutId */}
        <nav
          aria-label="Primary workspace views"
          className="order-3 flex w-full items-center justify-center rounded-lg border border-[#27272A] bg-[#121215] p-1 sm:order-2 sm:w-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`nav-tab-${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
                className={cn(
                  'relative flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:flex-initial',
                  isActive
                    ? 'text-zinc-50'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-md border border-[#27272A] bg-[#1E1E24] shadow-xs"
                  />
                )}
                <Icon className="relative z-10 size-3.5" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Right: Actions */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="cmdk-trigger"
            onClick={onOpenCommandPalette}
            className="hidden h-8 border-[#27272A] bg-[#121215] px-2.5 text-xs text-zinc-300 hover:border-zinc-600 hover:bg-[#18181B] hover:text-zinc-100 md:inline-flex"
            aria-label="Open Command Palette"
          >
            <Command className="size-3.5 text-zinc-400" aria-hidden="true" />
            <span>Search</span>
            <kbd className="ml-1 rounded border border-[#27272A] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              ⌘K
            </kbd>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            data-testid="settings-trigger"
            onClick={onOpenSettings}
            className="size-8 border-[#27272A] bg-[#121215] text-zinc-300 hover:border-zinc-600 hover:bg-[#18181B] hover:text-zinc-100"
            aria-label="Workspace settings and profile"
          >
            <Settings className="size-3.5" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            size="sm"
            data-testid="parse-notice-cta"
            onClick={onOpenParser}
            className="h-8 bg-indigo-600 px-3 text-xs font-medium text-white shadow-xs hover:bg-indigo-500"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Parse Placement Notice</span>
            <span className="sm:hidden">Parse Notice</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
