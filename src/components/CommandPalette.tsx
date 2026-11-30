import { useEffect } from 'react'
import {
  BarChart3,
  CalendarClock,
  Kanban,
  Plus,
  RotateCcw,
  Settings,
} from 'lucide-react'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { usePlacement } from '@/context/PlacementContext'
import type { AppView } from '@/types/placement'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectView: (view: AppView) => void
  onOpenDrive: (driveId: string) => void
  onOpenParser: () => void
  onOpenSettings: () => void
}

export function CommandPalette({
  open,
  onOpenChange,
  onSelectView,
  onOpenDrive,
  onOpenParser,
  onOpenSettings,
}: CommandPaletteProps) {
  const { drives, resetDemoData } = usePlacement()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onOpenChange])

  function runAndClose(action: () => void) {
    action()
    onOpenChange(false)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="PlacePulse Command Palette"
      description="Jump to views, inspect drives, or parse a new notice."
      className="border border-[#27272A] bg-[#121215] text-zinc-100"
    >
      <Command className="bg-[#121215] text-zinc-100">
        <CommandInput
          data-testid="command-palette-input"
          placeholder="Type a command or search company..."
        />
        <CommandList>
          <CommandEmpty>No matching commands or drives.</CommandEmpty>

          <CommandGroup heading="Quick Actions">
            <CommandItem onSelect={() => runAndClose(onOpenParser)}>
              <Plus className="size-4 text-indigo-400" aria-hidden="true" />
              <span>Parse Placement Notice</span>
              <CommandShortcut>AI / Fallback</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runAndClose(onOpenSettings)}>
              <Settings className="size-4 text-zinc-400" aria-hidden="true" />
              <span>Profile &amp; Eligibility Settings</span>
            </CommandItem>
            <CommandItem onSelect={() => runAndClose(resetDemoData)}>
              <RotateCcw className="size-4 text-rose-400" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator className="bg-[#27272A]" />

          <CommandGroup heading="Views">
            <CommandItem onSelect={() => runAndClose(() => onSelectView('pipeline'))}>
              <Kanban className="size-4 text-zinc-400" aria-hidden="true" />
              <span>Pipeline Board</span>
              <CommandShortcut>Kanban</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runAndClose(() => onSelectView('deadlines'))}>
              <CalendarClock className="size-4 text-zinc-400" aria-hidden="true" />
              <span>Deadlines &amp; Timeline</span>
            </CommandItem>
            <CommandItem onSelect={() => runAndClose(() => onSelectView('analytics'))}>
              <BarChart3 className="size-4 text-zinc-400" aria-hidden="true" />
              <span>Placement Analytics</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator className="bg-[#27272A]" />

          <CommandGroup heading="Campus Drives">
            {drives.map((drive) => (
              <CommandItem
                key={drive.id}
                value={`${drive.company} ${drive.role} ${drive.skills.join(' ')}`}
                onSelect={() =>
                  runAndClose(() => {
                    onSelectView('pipeline')
                    onOpenDrive(drive.id)
                  })
                }
              >
                <span className="flex size-5 items-center justify-center rounded border border-[#27272A] bg-[#09090B] font-mono text-[10px] text-zinc-300">
                  {drive.logoInitials}
                </span>
                <span className="font-medium">{drive.company}</span>
                <span className="truncate text-xs text-zinc-400">
                  {drive.role}
                </span>
                <CommandShortcut>{drive.ctcDisplay}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
