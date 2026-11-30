import { useState, type FormEvent } from 'react'
import { Loader2, Mail, MessageSquare, Sparkles, Wand2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
import { Textarea } from '@/components/ui/textarea'
import { usePlacement } from '@/context/PlacementContext'
import { formatShortDateTime } from '@/lib/eligibility'
import {
  parsePlacementNotice,
  SAMPLE_NOTICES,
  type SampleNotice,
} from '@/lib/jdParser'
import type { ParsedNoticeResult } from '@/types/placement'

interface ParseNoticeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (driveId: string) => void
}

export function ParseNoticeModal({
  open,
  onOpenChange,
  onCreated,
}: ParseNoticeModalProps) {
  const { addDriveFromNotice } = usePlacement()
  const [rawText, setRawText] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [parsed, setParsed] = useState<ParsedNoticeResult | null>(null)

  async function runParse(textToParse: string) {
    if (!textToParse.trim()) return
    setIsParsing(true)
    try {
      const result = await parsePlacementNotice(textToParse)
      setParsed(result)
    } finally {
      setIsParsing(false)
    }
  }

  function handleTrySample(sample: SampleNotice) {
    setRawText(sample.text)
    void runParse(sample.text)
  }

  function handleAddCard(e: FormEvent) {
    e.preventDefault()
    if (!parsed) return
    const created = addDriveFromNotice(parsed)
    setRawText('')
    setParsed(null)
    onOpenChange(false)
    onCreated(created.id)
  }

  function handleClose(nextOpen: boolean) {
    if (!nextOpen) {
      setIsParsing(false)
    }
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        data-testid="parse-notice-modal"
        className="max-h-[90vh] overflow-y-auto border-[#27272A] bg-[#121215] text-zinc-100 sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-zinc-50">
            <Sparkles className="size-4 text-indigo-400" aria-hidden="true" />
            <span>Parse Placement Notice</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Paste any T&amp;P email or messy WhatsApp forward. Uses Gemini via{' '}
            <code className="rounded bg-[#09090B] px-1 py-0.5 font-mono text-[11px] text-zinc-300">
              /api/parse-jd
            </code>{' '}
            with automatic local parser fallback.
          </DialogDescription>
        </DialogHeader>

        {/* One-Click Sample Chips */}
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-zinc-400">
            Try Sample Notice (1-Click):
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_NOTICES.map((sample) => (
              <Button
                key={sample.id}
                type="button"
                variant="outline"
                size="sm"
                data-testid={`sample-chip-${sample.id}`}
                onClick={() => handleTrySample(sample)}
                className="h-7 gap-1.5 border-[#27272A] bg-[#09090B] text-xs text-zinc-200 hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-200"
              >
                {sample.channel === 'Email' ? (
                  <Mail className="size-3 text-indigo-400" aria-hidden="true" />
                ) : (
                  <MessageSquare className="size-3 text-emerald-400" aria-hidden="true" />
                )}
                <span>{sample.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Raw Notice Textarea */}
        <div className="space-y-2">
          <Textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={6}
            data-testid="parse-notice-textarea"
            placeholder="Paste placement cell notice here (company, role, CTC, CGPA cutoff, deadline, skills)..."
            aria-label="Placement notice text"
            className="border-[#27272A] bg-[#09090B] font-mono text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-500">
              Extracts company, role, CTC, CGPA cutoff, backlogs, deadline &amp; skills
            </span>
            <Button
              type="button"
              size="sm"
              disabled={!rawText.trim() || isParsing}
              data-testid="extract-notice-button"
              onClick={() => void runParse(rawText)}
              className="h-8 bg-indigo-600 text-xs text-white hover:bg-indigo-500"
            >
              {isParsing ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  <span>Parsing...</span>
                </>
              ) : (
                <>
                  <Wand2 className="size-3.5" aria-hidden="true" />
                  <span>Extract Details</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Structured Editable Preview */}
        {parsed && (
          <form onSubmit={handleAddCard} className="space-y-4 pt-1">
            <Separator className="bg-[#27272A]" />
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-100">
                Extracted Drive Preview
              </p>
              <Badge
                variant="outline"
                data-testid="parser-source-badge"
                className="border-indigo-500/35 bg-indigo-500/10 text-[10px] text-indigo-300"
              >
                {parsed.source === 'gemini'
                  ? 'Extracted with Gemini AI'
                  : 'Extracted via Smart Local Parser'}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">Company</label>
                <Input
                  value={parsed.company}
                  onChange={(e) =>
                    setParsed({ ...parsed, company: e.target.value })
                  }
                  data-testid="parsed-company-input"
                  className="h-8 border-[#27272A] bg-[#09090B] text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">Role</label>
                <Input
                  value={parsed.role}
                  onChange={(e) =>
                    setParsed({ ...parsed, role: e.target.value })
                  }
                  data-testid="parsed-role-input"
                  className="h-8 border-[#27272A] bg-[#09090B] text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">CTC (LPA)</label>
                <Input
                  type="number"
                  step="0.5"
                  value={parsed.ctcLpa}
                  onChange={(e) => {
                    const num = Number.parseFloat(e.target.value) || 0
                    setParsed({
                      ...parsed,
                      ctcLpa: num,
                      ctcDisplay: `${num} LPA`,
                    })
                  }}
                  className="h-8 border-[#27272A] bg-[#09090B] font-mono text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Min CGPA</label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={parsed.minCgpa}
                    onChange={(e) =>
                      setParsed({
                        ...parsed,
                        minCgpa: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                    className="h-8 border-[#27272A] bg-[#09090B] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400">Max Backlogs</label>
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    value={parsed.maxBacklogs}
                    onChange={(e) =>
                      setParsed({
                        ...parsed,
                        maxBacklogs: Number.parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="h-8 border-[#27272A] bg-[#09090B] font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-zinc-400">
                  Deadline:{' '}
                  <span className="font-mono text-zinc-200">
                    {formatShortDateTime(parsed.registrationDeadline)}
                  </span>
                </span>
                <span className="text-zinc-400">Location: {parsed.location}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {parsed.skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="border-[#27272A] bg-[#121215] text-[10px] text-zinc-300"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <DialogFooter className="border-[#27272A] bg-[#0D0D10]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleClose(false)}
                className="border-[#27272A] bg-[#121215] text-xs text-zinc-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                data-testid="create-parsed-drive-button"
                className="bg-indigo-600 text-xs text-white hover:bg-indigo-500"
              >
                Create Kanban Card
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
