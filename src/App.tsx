import { lazy, Suspense, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { CommandPalette } from '@/components/CommandPalette'
import { DeadlinesView } from '@/components/DeadlinesView'
import { DriveDrawer } from '@/components/DriveDrawer'
import { Header } from '@/components/Header'
import { KanbanBoard } from '@/components/KanbanBoard'
import { ParseNoticeModal } from '@/components/ParseNoticeModal'
import { SettingsDialog } from '@/components/SettingsDialog'
import { TooltipProvider } from '@/components/ui/tooltip'
import { PlacementProvider } from '@/context/PlacementContext'
import type { AppView } from '@/types/placement'

const AnalyticsView = lazy(() =>
  import('@/components/AnalyticsView').then((mod) => ({
    default: mod.AnalyticsView,
  }))
)

function PlacePulseWorkspace() {
  const [activeView, setActiveView] = useState<AppView>('pipeline')
  const [selectedDriveId, setSelectedDriveId] = useState<string | null>(null)
  const [parserOpen, setParserOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenParser={() => setParserOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
        {activeView === 'pipeline' && (
          <KanbanBoard onOpenDrive={setSelectedDriveId} />
        )}
        {activeView === 'deadlines' && (
          <DeadlinesView onOpenDrive={setSelectedDriveId} />
        )}
        {activeView === 'analytics' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl rounded-xl border border-[#27272A] bg-[#121215] p-8 text-center text-xs text-zinc-400">
                Loading analytics...
              </div>
            }
          >
            <AnalyticsView />
          </Suspense>
        )}
      </main>

      <DriveDrawer
        driveId={selectedDriveId}
        onClose={() => setSelectedDriveId(null)}
      />

      <ParseNoticeModal
        open={parserOpen}
        onOpenChange={setParserOpen}
        onCreated={(driveId) => {
          setActiveView('pipeline')
          setSelectedDriveId(driveId)
        }}
      />

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onSelectView={setActiveView}
        onOpenDrive={setSelectedDriveId}
        onOpenParser={() => setParserOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <PlacementProvider>
          <PlacePulseWorkspace />
        </PlacementProvider>
      </TooltipProvider>
    </MotionConfig>
  )
}

export default App
