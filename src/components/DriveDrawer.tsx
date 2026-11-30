import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  MapPin,
  MessageSquarePlus,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { usePlacement } from '@/context/PlacementContext'
import {
  checkEligibility,
  formatShortDateTime,
  getReadinessPercent,
} from '@/lib/eligibility'
import { evaluateResumeMatch } from '@/lib/resumeMatch'
import {
  PIPELINE_STAGES,
  type Drive,
  type PipelineStage,
  type PrepCategory,
  type SeniorQuestion,
} from '@/types/placement'

interface DriveDrawerProps {
  driveId: string | null
  onClose: () => void
}

const PREP_CATEGORIES: readonly PrepCategory[] = [
  'DSA',
  'OS',
  'DBMS',
  'System Design',
]

export function DriveDrawer({ driveId, onClose }: DriveDrawerProps) {
  const {
    drives,
    profile,
    moveDriveStage,
    deleteDrive,
    updateDriveNotes,
    togglePrepItem,
    addPrepItem,
    addSeniorQuestion,
    updateResumeBullets,
  } = usePlacement()

  const drive = drives.find((d) => d.id === driveId) ?? null

  return (
    <Sheet open={Boolean(drive)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        data-testid="drive-detail-drawer"
        className="w-full border-l border-[#27272A] bg-[#121215] p-0 text-zinc-100 data-[side=right]:sm:max-w-xl data-[side=right]:md:max-w-2xl"
      >
        {drive ? (
          <DriveDrawerBody
            key={drive.id}
            drive={drive}
            profile={profile}
            onMoveStage={moveDriveStage}
            onDelete={(id) => {
              deleteDrive(id)
              onClose()
            }}
            onUpdateNotes={updateDriveNotes}
            onTogglePrep={togglePrepItem}
            onAddPrep={addPrepItem}
            onAddQuestion={addSeniorQuestion}
            onUpdateResume={updateResumeBullets}
          />
        ) : (
          <SheetHeader>
            <SheetTitle>Drive Details</SheetTitle>
            <SheetDescription>Select a drive to inspect details.</SheetDescription>
          </SheetHeader>
        )}
      </SheetContent>
    </Sheet>
  )
}

interface DriveDrawerBodyProps {
  drive: Drive
  profile: ReturnType<typeof usePlacement>['profile']
  onMoveStage: (driveId: string, stage: PipelineStage) => void
  onDelete: (driveId: string) => void
  onUpdateNotes: (driveId: string, notes: string) => void
  onTogglePrep: (driveId: string, itemId: string) => void
  onAddPrep: (driveId: string, category: PrepCategory, title: string) => void
  onAddQuestion: (driveId: string, question: Omit<SeniorQuestion, 'id'>) => void
  onUpdateResume: (driveId: string, bullets: string) => void
}

function DriveDrawerBody({
  drive,
  profile,
  onMoveStage,
  onDelete,
  onUpdateNotes,
  onTogglePrep,
  onAddPrep,
  onAddQuestion,
  onUpdateResume,
}: DriveDrawerBodyProps) {
  const eligibility = checkEligibility(drive, profile)
  const readiness = getReadinessPercent(drive.prepChecklist)
  const resumeResult = evaluateResumeMatch(drive.resumeBullets, drive)

  const [newPrepCategory, setNewPrepCategory] = useState<PrepCategory>('DSA')
  const [newPrepTitle, setNewPrepTitle] = useState('')

  const [qRound, setQRound] = useState('Technical Round 1')
  const [qDifficulty, setQDifficulty] =
    useState<SeniorQuestion['difficulty']>('Medium')
  const [qAuthor, setQAuthor] = useState('2026 Batch Alumnus')
  const [qText, setQText] = useState('')

  function handleAddPrepSubmit(e: FormEvent) {
    e.preventDefault()
    if (!newPrepTitle.trim()) return
    onAddPrep(drive.id, newPrepCategory, newPrepTitle.trim())
    setNewPrepTitle('')
  }

  function handleAddQuestionSubmit(e: FormEvent) {
    e.preventDefault()
    if (!qText.trim()) return
    onAddQuestion(drive.id, {
      round: qRound.trim() || 'Technical Round',
      difficulty: qDifficulty,
      author: qAuthor.trim() || 'Senior Alumnus',
      year: String(new Date().getFullYear()),
      question: qText.trim(),
    })
    setQText('')
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Drawer Header */}
      <SheetHeader className="border-b border-[#27272A] bg-[#0D0D10] px-6 py-5 pr-12">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-xl border font-mono text-sm font-semibold',
              drive.brandHue
            )}
          >
            {drive.logoInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <SheetTitle className="text-lg font-semibold text-zinc-50">
                {drive.company}
              </SheetTitle>
              <Badge
                variant="outline"
                className={cn(
                  'gap-1 text-[11px]',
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
                <span>{eligibility.eligible ? 'Eligible' : 'Ineligible'}</span>
              </Badge>
            </div>
            <SheetDescription className="mt-0.5 text-sm text-zinc-400">
              {drive.role}
            </SheetDescription>
          </div>
        </div>

        {/* Quick Stage & External Link Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Stage</span>
            <Select
              value={drive.stage}
              onValueChange={(val) =>
                onMoveStage(drive.id, val as PipelineStage)
              }
            >
              <SelectTrigger
                data-testid="drawer-stage-select"
                className="h-8 w-44 border-[#27272A] bg-[#121215] text-xs text-zinc-100"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[#27272A] bg-[#121215] text-zinc-100">
                {PIPELINE_STAGES.map((stage) => (
                  <SelectItem
                    key={stage.id}
                    value={stage.id}
                    className="text-xs focus:bg-zinc-800"
                  >
                    {stage.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 border-[#27272A] bg-[#121215] text-xs text-zinc-200 hover:bg-zinc-800"
            >
              <a
                href={drive.registrationLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Portal Link</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(drive.id)}
              aria-label={`Remove ${drive.company}`}
              className="size-8 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </SheetHeader>

      {/* 4 Tabs */}
      <Tabs
        defaultValue="overview"
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="border-b border-[#27272A] bg-[#0D0D10] px-6 py-2">
          <TabsList className="grid w-full grid-cols-4 gap-1 border border-[#27272A] bg-[#121215] p-1">
            <TabsTrigger
              value="overview"
              data-testid="drawer-tab-overview"
              className="text-xs data-active:bg-[#1E1E24] data-active:text-zinc-50"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="prep"
              data-testid="drawer-tab-prep"
              className="text-xs data-active:bg-[#1E1E24] data-active:text-zinc-50"
            >
              Prep ({readiness}%)
            </TabsTrigger>
            <TabsTrigger
              value="questions"
              data-testid="drawer-tab-questions"
              className="text-xs data-active:bg-[#1E1E24] data-active:text-zinc-50"
            >
              Senior Qs ({drive.seniorQuestions.length})
            </TabsTrigger>
            <TabsTrigger
              value="resume"
              data-testid="drawer-tab-resume"
              className="text-xs data-active:bg-[#1E1E24] data-active:text-zinc-50"
            >
              Resume Match
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="min-h-0 flex-1 px-6 py-5">
          {/* TAB 1: OVERVIEW */}
          <TabsContent value="overview" className="mt-0 space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3">
                <p className="text-[11px] text-zinc-400">Compensation</p>
                <p className="mt-1 font-mono text-sm font-semibold text-zinc-50 tabular-nums">
                  {drive.ctcDisplay}
                </p>
              </div>
              <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3">
                <p className="text-[11px] text-zinc-400">Cutoff Criteria</p>
                <p className="mt-1 font-mono text-sm font-semibold text-zinc-50 tabular-nums">
                  {drive.minCgpa.toFixed(1)} CGPA · {drive.maxBacklogs} BL
                </p>
              </div>
              <div className="col-span-2 rounded-lg border border-[#27272A] bg-[#09090B] p-3 sm:col-span-1">
                <p className="text-[11px] text-zinc-400">Location</p>
                <p className="mt-1 flex items-center gap-1 truncate text-sm font-medium text-zinc-100">
                  <MapPin className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                  <span className="truncate">{drive.location}</span>
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3.5 space-y-2">
              <p className="text-xs font-medium text-zinc-300">Schedule &amp; Round Dates</p>
              <div className="grid gap-2 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-2 text-zinc-300">
                  <Calendar className="size-3.5 text-amber-400" aria-hidden="true" />
                  <div>
                    <span className="block text-[10px] text-zinc-500 uppercase">Registration</span>
                    <span className="font-mono tabular-nums">
                      {formatShortDateTime(drive.dates.registrationDeadline)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <Calendar className="size-3.5 text-indigo-400" aria-hidden="true" />
                  <div>
                    <span className="block text-[10px] text-zinc-500 uppercase">Online Test</span>
                    <span className="font-mono tabular-nums">
                      {drive.dates.oaDate
                        ? formatShortDateTime(drive.dates.oaDate)
                        : 'Pending'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <Calendar className="size-3.5 text-emerald-400" aria-hidden="true" />
                  <div>
                    <span className="block text-[10px] text-zinc-500 uppercase">Interview</span>
                    <span className="font-mono tabular-nums">
                      {drive.dates.interviewDate
                        ? formatShortDateTime(drive.dates.interviewDate)
                        : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-300">Eligibility Check</p>
              <p
                className={cn(
                  'rounded-lg border px-3 py-2 text-xs',
                  eligibility.eligible
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                )}
              >
                {eligibility.reason}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-300">Role Summary &amp; Skills</p>
              <p className="text-xs leading-relaxed text-zinc-300">
                {drive.jdSummary}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {drive.skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="border-[#27272A] bg-[#09090B] text-[11px] text-zinc-300"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator className="bg-[#27272A]" />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="drive-notes-editor"
                  className="text-xs font-medium text-zinc-300"
                >
                  Personal Prep Notes
                </label>
                <span className="text-[11px] text-zinc-500">Auto-saved locally</span>
              </div>
              <Textarea
                id="drive-notes-editor"
                data-testid="drive-notes-textarea"
                rows={4}
                value={drive.notes}
                onChange={(e) => onUpdateNotes(drive.id, e.target.value)}
                placeholder="Jot down recruiter hints, round structure, or referral contacts..."
                className="border-[#27272A] bg-[#09090B] text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
          </TabsContent>

          {/* TAB 2: PREP CHECKLIST */}
          <TabsContent value="prep" className="mt-0 space-y-5">
            <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-200">
                  Syllabus &amp; Core CS Readiness
                </span>
                <span className="font-mono font-semibold text-indigo-400 tabular-nums">
                  {readiness}% Ready
                </span>
              </div>
              <Progress
                value={readiness}
                className="h-2 bg-[#27272A] [&_[data-slot=progress-indicator]]:bg-indigo-500"
              />
              <p className="text-[11px] text-zinc-400">
                {drive.prepChecklist.filter((i) => i.completed).length} of{' '}
                {drive.prepChecklist.length} checkpoints completed
              </p>
            </div>

            <div className="space-y-2">
              {drive.prepChecklist.map((item) => (
                <label
                  key={item.id}
                  data-testid={`prep-item-${item.id}`}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#27272A] bg-[#09090B] p-3 transition-colors hover:border-zinc-700"
                >
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => onTogglePrep(drive.id, item.id)}
                    className="mt-0.5 border-zinc-600 data-[state=checked]:border-indigo-500 data-[state=checked]:bg-indigo-600"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <span
                      className={cn(
                        'block text-xs leading-snug',
                        item.completed
                          ? 'text-zinc-500 line-through'
                          : 'text-zinc-100'
                      )}
                    >
                      {item.title}
                    </span>
                    <Badge
                      variant="outline"
                      className="border-[#27272A] bg-[#121215] px-1.5 py-0 text-[10px] text-zinc-400"
                    >
                      {item.category}
                    </Badge>
                  </div>
                </label>
              ))}
            </div>

            <form
              onSubmit={handleAddPrepSubmit}
              className="rounded-lg border border-[#27272A] bg-[#09090B] p-3 space-y-2.5"
            >
              <p className="text-xs font-medium text-zinc-300">Add Custom Prep Item</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Select
                  value={newPrepCategory}
                  onValueChange={(v) => setNewPrepCategory(v as PrepCategory)}
                >
                  <SelectTrigger className="h-8 w-full border-[#27272A] bg-[#121215] text-xs sm:w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#27272A] bg-[#121215] text-zinc-100">
                    {PREP_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-xs">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={newPrepTitle}
                  onChange={(e) => setNewPrepTitle(e.target.value)}
                  placeholder="e.g., Implement LRU Cache & Trie..."
                  className="h-8 flex-1 border-[#27272A] bg-[#121215] text-xs"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-8 bg-indigo-600 text-xs text-white hover:bg-indigo-500"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add</span>
                </Button>
              </div>
            </form>
          </TabsContent>

          {/* TAB 3: SENIOR QUESTIONS */}
          <TabsContent value="questions" className="mt-0 space-y-5">
            <div className="space-y-3">
              {drive.seniorQuestions.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#27272A] bg-[#09090B] p-6 text-center text-xs text-zinc-400">
                  No past questions logged yet for {drive.company}. Add one below!
                </div>
              ) : (
                drive.seniorQuestions.map((sq) => (
                  <div
                    key={sq.id}
                    className="rounded-lg border border-[#27272A] bg-[#09090B] p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        className="border-indigo-500/30 bg-indigo-500/10 text-[11px] text-indigo-300"
                      >
                        {sq.round}
                      </Badge>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 font-medium',
                            sq.difficulty === 'Hard'
                              ? 'bg-rose-500/15 text-rose-300'
                              : sq.difficulty === 'Medium'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                          )}
                        >
                          {sq.difficulty}
                        </span>
                        <span className="text-zinc-500">{sq.author}</span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-100">
                      {sq.question}
                    </p>
                  </div>
                ))
              )}
            </div>

            <Separator className="bg-[#27272A]" />

            <form
              onSubmit={handleAddQuestionSubmit}
              data-testid="add-senior-question-form"
              className="rounded-lg border border-[#27272A] bg-[#09090B] p-3.5 space-y-3"
            >
              <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                <MessageSquarePlus className="size-3.5 text-indigo-400" aria-hidden="true" />
                <span>Add Crowdsourced Senior Question</span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Input
                  value={qRound}
                  onChange={(e) => setQRound(e.target.value)}
                  placeholder="Round (e.g., OA, Tech 2)"
                  aria-label="Interview round"
                  className="h-8 border-[#27272A] bg-[#121215] text-xs"
                />
                <Select
                  value={qDifficulty}
                  onValueChange={(v) =>
                    setQDifficulty(v as SeniorQuestion['difficulty'])
                  }
                >
                  <SelectTrigger className="h-8 border-[#27272A] bg-[#121215] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#27272A] bg-[#121215] text-zinc-100">
                    <SelectItem value="Easy" className="text-xs">Easy</SelectItem>
                    <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
                    <SelectItem value="Hard" className="text-xs">Hard</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={qAuthor}
                  onChange={(e) => setQAuthor(e.target.value)}
                  placeholder="Contributor / Batch"
                  aria-label="Contributor name"
                  className="h-8 border-[#27272A] bg-[#121215] text-xs"
                />
              </div>

              <Textarea
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                rows={3}
                placeholder="Describe the exact coding or system design prompt asked..."
                aria-label="Question text"
                data-testid="senior-question-input"
                className="border-[#27272A] bg-[#121215] text-xs text-zinc-100 placeholder:text-zinc-500"
              />

              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  data-testid="submit-senior-question"
                  className="h-8 bg-indigo-600 text-xs text-white hover:bg-indigo-500"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add Question</span>
                </Button>
              </div>
            </form>
          </TabsContent>

          {/* TAB 4: RESUME MATCH */}
          <TabsContent value="resume" className="mt-0 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="resume-bullets-input"
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-200"
                >
                  <FileSearch className="size-3.5 text-indigo-400" aria-hidden="true" />
                  <span>Paste Resume Bullets</span>
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() =>
                    onUpdateResume(
                      drive.id,
                      `Built scalable ${drive.skills.slice(0, 3).join(', ')} services cutting API p99 latency by 42% across 15k concurrent users.`
                    )
                  }
                  className="text-[11px] text-indigo-400 hover:bg-indigo-500/10 hover:text-indigo-300"
                >
                  <Sparkles className="size-3" aria-hidden="true" />
                  <span>Insert sample bullet</span>
                </Button>
              </div>
              <Textarea
                id="resume-bullets-input"
                data-testid="resume-bullets-textarea"
                rows={5}
                value={drive.resumeBullets}
                onChange={(e) => onUpdateResume(drive.id, e.target.value)}
                placeholder="Paste your project/internship bullet points here to benchmark against the JD keywords..."
                className="border-[#27272A] bg-[#09090B] text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500"
              />
            </div>

            <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">
                  JD Keyword Alignment Score
                </span>
                <span
                  data-testid="resume-match-score"
                  className={cn(
                    'font-mono text-lg font-bold tabular-nums',
                    resumeResult.score >= 70
                      ? 'text-emerald-400'
                      : resumeResult.score >= 40
                        ? 'text-amber-400'
                        : 'text-rose-400'
                  )}
                >
                  {resumeResult.score}%
                </span>
              </div>
              <Progress
                value={resumeResult.score}
                className="h-2 bg-[#27272A] [&_[data-slot=progress-indicator]]:bg-emerald-500"
              />
              <p className="text-xs text-zinc-400">{resumeResult.summary}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3.5 space-y-2.5">
                <p className="text-xs font-medium text-emerald-300">
                  Matched Keywords ({resumeResult.matched.length})
                </p>
                {resumeResult.matched.length === 0 ? (
                  <p className="text-[11px] text-zinc-500">No matches yet</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {resumeResult.matched.map((kw) => (
                      <Badge
                        key={kw}
                        variant="outline"
                        className="border-emerald-500/35 bg-emerald-500/10 text-[11px] text-emerald-300"
                      >
                        {kw}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3.5 space-y-2.5">
                <p className="text-xs font-medium text-amber-300">
                  Missing Keywords ({resumeResult.missing.length})
                </p>
                {resumeResult.missing.length === 0 ? (
                  <p className="text-[11px] text-emerald-400">
                    All required JD keywords covered!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {resumeResult.missing.map((kw) => (
                      <Badge
                        key={kw}
                        variant="outline"
                        className="border-amber-500/35 bg-amber-500/10 text-[11px] text-amber-300"
                      >
                        {kw}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  )
}
