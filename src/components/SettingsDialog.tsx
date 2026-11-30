import { useState, type FormEvent } from 'react'
import { RotateCcw, Save, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { usePlacement } from '@/context/PlacementContext'
import type { StudentProfile } from '@/types/placement'

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { profile, updateProfile, resetDemoData } = usePlacement()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="settings-dialog"
        className="border-[#27272A] bg-[#121215] text-zinc-100 sm:max-w-md"
      >
        {open && (
          <SettingsForm
            key={`${profile.cgpa}-${profile.activeBacklogs}-${profile.name}`}
            profile={profile}
            onSave={(updated) => {
              updateProfile(updated)
              onOpenChange(false)
            }}
            onReset={() => {
              resetDemoData()
              onOpenChange(false)
            }}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function SettingsForm({
  profile,
  onSave,
  onReset,
  onCancel,
}: {
  profile: StudentProfile
  onSave: (profile: StudentProfile) => void
  onReset: () => void
  onCancel: () => void
}) {
  const [name, setName] = useState(profile.name)
  const [cgpa, setCgpa] = useState(String(profile.cgpa))
  const [backlogs, setBacklogs] = useState(String(profile.activeBacklogs))

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const parsedCgpa = Math.min(10, Math.max(0, Number.parseFloat(cgpa) || 0))
    const parsedBacklogs = Math.min(
      20,
      Math.max(0, Number.parseInt(backlogs, 10) || 0)
    )
    onSave({
      ...profile,
      name: name.trim() || profile.name,
      cgpa: parsedCgpa,
      activeBacklogs: parsedBacklogs,
    })
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-base font-semibold text-zinc-50">
          <UserCheck className="size-4 text-indigo-400" aria-hidden="true" />
          <span>Student Profile &amp; Workspace Settings</span>
        </DialogTitle>
        <DialogDescription className="text-xs text-zinc-400">
          Changing CGPA or active backlogs updates Eligible / Ineligible badges across all Kanban cards immediately.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="text-xs text-zinc-300">
            Student Name
          </label>
          <Input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9 border-[#27272A] bg-[#09090B] text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="profile-cgpa" className="text-xs text-zinc-300">
              Current CGPA (0–10)
            </label>
            <Input
              id="profile-cgpa"
              data-testid="settings-cgpa-input"
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={cgpa}
              onChange={(e) => setCgpa(e.target.value)}
              className="h-9 border-[#27272A] bg-[#09090B] font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-backlogs" className="text-xs text-zinc-300">
              Active Backlogs
            </label>
            <Input
              id="profile-backlogs"
              data-testid="settings-backlogs-input"
              type="number"
              min="0"
              max="20"
              value={backlogs}
              onChange={(e) => setBacklogs(e.target.value)}
              className="h-9 border-[#27272A] bg-[#09090B] font-mono text-xs"
            />
          </div>
        </div>

        <Separator className="bg-[#27272A]" />

        <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/25 bg-rose-500/5 p-3">
          <div>
            <p className="text-xs font-medium text-rose-200">
              Reset Demo Workspace
            </p>
            <p className="text-[11px] text-zinc-400">
              Restores 6 campus drives &amp; 9.2 CGPA default
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            data-testid="reset-demo-button"
            onClick={onReset}
            className="h-8 text-xs"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </Button>
        </div>

        <DialogFooter className="border-[#27272A] bg-[#0D0D10]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            className="border-[#27272A] bg-[#121215] text-xs text-zinc-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            data-testid="save-settings-button"
            className="bg-indigo-600 text-xs text-white hover:bg-indigo-500"
          >
            <Save className="size-3.5" aria-hidden="true" />
            <span>Save Profile</span>
          </Button>
        </DialogFooter>
      </form>
    </>
  )
}
