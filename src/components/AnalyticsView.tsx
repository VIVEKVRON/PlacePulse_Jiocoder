import { useMemo } from 'react'
import { Award, Briefcase, CheckCircle2, Flame } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePlacement } from '@/context/PlacementContext'
import { checkEligibility } from '@/lib/eligibility'
import type { PipelineStage, PrepCategory } from '@/types/placement'

const STAGE_ORDER: Record<PipelineStage, number> = {
  eligible: 0,
  applied: 1,
  oa: 2,
  technical: 3,
  offer: 4,
}

const TOPIC_CATEGORIES: readonly PrepCategory[] = [
  'DSA',
  'OS',
  'DBMS',
  'System Design',
]

export function AnalyticsView() {
  const { drives, profile } = usePlacement()

  const metrics = useMemo(() => {
    const total = drives.length
    const eligibleCount = drives.filter(
      (d) => checkEligibility(d, profile).eligible
    ).length
    const eligibilityRate =
      total > 0 ? Math.round((eligibleCount / total) * 100) : 0
    const activeProcesses = drives.filter(
      (d) => d.stage === 'applied' || d.stage === 'oa' || d.stage === 'technical'
    ).length
    const offers = drives.filter((d) => d.stage === 'offer').length

    // Cumulative stage funnel: how many drives reached at least each milestone
    const funnelStages: Array<{
      stage: string
      reached: number
      current: number
      fill: string
    }> = [
      {
        stage: 'Applied',
        reached: drives.filter((d) => STAGE_ORDER[d.stage] >= 1).length,
        current: drives.filter((d) => d.stage === 'applied').length,
        fill: '#6366F1',
      },
      {
        stage: 'OA',
        reached: drives.filter((d) => STAGE_ORDER[d.stage] >= 2).length,
        current: drives.filter((d) => d.stage === 'oa').length,
        fill: '#F59E0B',
      },
      {
        stage: 'Tech',
        reached: drives.filter((d) => STAGE_ORDER[d.stage] >= 3).length,
        current: drives.filter((d) => d.stage === 'technical').length,
        fill: '#38BDF8',
      },
      {
        stage: 'Offer',
        reached: drives.filter((d) => STAGE_ORDER[d.stage] >= 4).length,
        current: drives.filter((d) => d.stage === 'offer').length,
        fill: '#10B981',
      },
    ]

    const topicReadiness = TOPIC_CATEGORIES.map((category) => {
      const items = drives.flatMap((d) =>
        d.prepChecklist.filter((p) => p.category === category)
      )
      const done = items.filter((p) => p.completed).length
      const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0
      return {
        subject: category,
        readiness: pct,
        completed: done,
        total: items.length,
      }
    })

    return {
      total,
      eligibleCount,
      eligibilityRate,
      activeProcesses,
      offers,
      funnelStages,
      topicReadiness,
    }
  }, [drives, profile])

  const kpiCards = [
    {
      label: 'Total Drives',
      value: String(metrics.total),
      sub: 'Tracked in pipeline',
      icon: Briefcase,
      accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
    },
    {
      label: 'Eligibility Rate',
      value: `${metrics.eligibilityRate}%`,
      sub: `${metrics.eligibleCount} of ${metrics.total} cutoffs met`,
      icon: CheckCircle2,
      accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    },
    {
      label: 'Active Processes',
      value: String(metrics.activeProcesses),
      sub: 'Applied, OA & Tech rounds',
      icon: Flame,
      accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    },
    {
      label: 'Offers / HR',
      value: String(metrics.offers),
      sub: 'Final stage conversions',
      icon: Award,
      accent: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    },
  ]

  return (
    <div data-testid="analytics-view" className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-zinc-50">
          Placement Analytics
        </h1>
        <p className="text-xs text-zinc-400">
          Live funnel conversion across application stages and core CS topic readiness
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              data-testid={`kpi-${kpi.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              className="rounded-xl border border-[#27272A] bg-[#121215] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">
                  {kpi.label}
                </span>
                <div
                  className={`flex size-8 items-center justify-center rounded-lg border ${kpi.accent}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-zinc-50 tabular-nums">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] text-zinc-400">{kpi.sub}</p>
            </div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Stage Conversion Funnel / Bar */}
        <section className="rounded-xl border border-[#27272A] bg-[#121215] p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Pipeline Stage Conversion
              </h2>
              <p className="text-xs text-zinc-400">
                Cumulative drives reaching Applied → OA → Tech → Offer
              </p>
            </div>
          </div>

          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={metrics.funnelStages}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                <XAxis
                  dataKey="stage"
                  stroke="#A1A1AA"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: '#27272A' }}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#A1A1AA"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#09090B',
                    borderColor: '#27272A',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#FAFAFA',
                  }}
                />
                <Bar dataKey="reached" name="Drives Reached" radius={[6, 6, 0, 0]}>
                  {metrics.funnelStages.map((entry) => (
                    <Cell key={entry.stage} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2 border-t border-[#27272A] pt-3">
            {metrics.funnelStages.map((st) => (
              <div key={st.stage} className="text-center">
                <span className="block text-[11px] text-zinc-400">{st.stage}</span>
                <span className="font-mono text-sm font-semibold text-zinc-100 tabular-nums">
                  {st.reached}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Topic Readiness Radar */}
        <section className="rounded-xl border border-[#27272A] bg-[#121215] p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Topic Readiness Breakdown
            </h2>
            <p className="text-xs text-zinc-400">
              Aggregated checklist completion across core CS tracks
            </p>
          </div>

          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="72%"
                data={metrics.topicReadiness}
              >
                <PolarGrid stroke="#27272A" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#E4E4E7', fontSize: 12 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: '#71717A', fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name="Readiness %"
                  dataKey="readiness"
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.28}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090B',
                    borderColor: '#27272A',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#FAFAFA',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#27272A] pt-3 sm:grid-cols-4">
            {metrics.topicReadiness.map((topic) => (
              <div key={topic.subject} className="text-center">
                <span className="block truncate text-[11px] text-zinc-400">
                  {topic.subject}
                </span>
                <span className="font-mono text-sm font-semibold text-indigo-300 tabular-nums">
                  {topic.readiness}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
