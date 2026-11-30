import type { ParsedNoticeResult } from '@/types/placement'

export interface SampleNotice {
  id: string
  label: string
  channel: 'Email' | 'WhatsApp'
  text: string
}

export const SAMPLE_NOTICES: readonly SampleNotice[] = [
  {
    id: 'sample-nvidia',
    label: 'NVIDIA Placement Email',
    channel: 'Email',
    text: `Subject: [CDC Campus Drive] NVIDIA — Systems & Embedded Software Engineer (2027 Batch)

Dear Final Year B.E. CSE / ECE Students,

NVIDIA is visiting campus for full-time hiring for the role of Systems & Embedded Software Engineer.
Location: Bengaluru / Pune (Hybrid)
Compensation: 26.5 LPA CTC (Base + RSU + Relocation)

Eligibility Criteria:
- Min CGPA: 8.0 and above
- Active Backlogs: 0 (No active backlogs allowed)

Required Skills: C++, Operating Systems, Linux Kernel, Multithreading, Computer Architecture, DSA.
Registration Deadline: Tomorrow at 6:00 PM IST (within 28 hours)
Apply on Superset: https://app.joinsuperset.com/students/drives/nvidia-systems-2027`,
  },
  {
    id: 'sample-cred',
    label: 'CRED WhatsApp Forward',
    channel: 'WhatsApp',
    text: `🚀 *CRED Campus Hiring Alert!* 🚀
Role: Backend Software Engineer (SDE-1)
CTC: ₹34,00,000 (34 LPA)
Location: Bengaluru
Cutoff: 7.5+ CGPA | Max 0 backlogs
Tech Stack: Java, Go, Kafka, Redis, PostgreSQL, Microservices, System Design, AWS
Last date to register: in 3 days by 11:59 PM
Form link -> https://careers.cred.club/campus/sde-1-drive
Please fill ASAP before T&P closes the sheet!!`,
  },
] as const

const KNOWN_SKILLS = [
  'TypeScript',
  'JavaScript',
  'React',
  'Next.js',
  'Node.js',
  'Python',
  'Java',
  'Go',
  'C++',
  'C',
  'Rust',
  'DSA',
  'System Design',
  'Operating Systems',
  'OS',
  'DBMS',
  'SQL',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'Kafka',
  'Docker',
  'Kubernetes',
  'AWS',
  'Linux',
  'Linux Kernel',
  'Multithreading',
  'Computer Architecture',
  'Computer Networks',
  'Microservices',
  'REST APIs',
  'GraphQL',
  'Spring Boot',
  'FastAPI',
  'Machine Learning',
  'PyTorch',
  'CUDA',
  'Git',
] as const

function extractFirstMatch(text: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match?.[1]) {
      return match[1].trim()
    }
  }
  return null
}

function parseCtcLpa(text: string): { ctcLpa: number; ctcDisplay: string } {
  const lpaRangeMatch = text.match(/(\d+(?:\.\d+)?)\s*[-–to]+\s*(\d+(?:\.\d+)?)\s*LPA/i)
  if (lpaRangeMatch) {
    const high = Number.parseFloat(lpaRangeMatch[2])
    const low = Number.parseFloat(lpaRangeMatch[1])
    return {
      ctcLpa: Number.isFinite(high) ? high : low,
      ctcDisplay: `${low}-${high} LPA`,
    }
  }

  const lpaMatch = text.match(/(?:CTC|Compensation|Package|Salary)?[:\s₹Rs.]*(\d+(?:\.\d+)?)\s*(?:LPA|Lakhs?\s*(?:per\s*annum|p\.?a\.?)?)/i)
  if (lpaMatch) {
    const val = Number.parseFloat(lpaMatch[1])
    if (Number.isFinite(val) && val > 0) {
      return {
        ctcLpa: val,
        ctcDisplay: `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)} LPA`,
      }
    }
  }

  const inrMatch = text.match(/(?:₹|Rs\.?|INR)\s*([\d,]{6,})/i)
  if (inrMatch) {
    const rawNumber = Number.parseFloat(inrMatch[1].replace(/,/g, ''))
    if (Number.isFinite(rawNumber) && rawNumber >= 100000) {
      const lpa = Math.round((rawNumber / 100000) * 10) / 10
      return {
        ctcLpa: lpa,
        ctcDisplay: `${lpa} LPA`,
      }
    }
  }

  return { ctcLpa: 18, ctcDisplay: '18 LPA (Est.)' }
}

function parseDeadlineIso(text: string, nowMs: number = Date.now()): string {
  const hoursMatch = text.match(/(?:within|in)\s+(\d+)\s*(?:hours?|hrs?)/i)
  if (hoursMatch) {
    const hours = Number.parseInt(hoursMatch[1], 10)
    if (Number.isFinite(hours) && hours > 0) {
      return new Date(nowMs + hours * 3600_000).toISOString()
    }
  }

  const daysMatch = text.match(/(?:within|in)\s+(\d+)\s*(?:days?)/i)
  if (daysMatch) {
    const days = Number.parseInt(daysMatch[1], 10)
    if (Number.isFinite(days) && days > 0) {
      return new Date(nowMs + days * 24 * 3600_000).toISOString()
    }
  }

  if (/tonight/i.test(text)) {
    const d = new Date(nowMs)
    d.setHours(23, 59, 0, 0)
    if (d.getTime() <= nowMs) d.setDate(d.getDate() + 1)
    return d.toISOString()
  }

  if (/tomorrow/i.test(text)) {
    const d = new Date(nowMs + 24 * 3600_000)
    d.setHours(18, 0, 0, 0)
    return d.toISOString()
  }

  const isoMatch = text.match(/\b(202\d-\d{2}-\d{2})(?:[T\s](\d{2}:\d{2}))?\b/)
  if (isoMatch) {
    const parsed = new Date(`${isoMatch[1]}T${isoMatch[2] ?? '23:59'}:00`)
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString()
  }

  const namedDateMatch = text.match(
    /(?:Deadline|Last\s*date|Apply\s*by|Register\s*by|Closes?)[:\-\s]*([A-Za-z]{3,9}\s+\d{1,2}(?:,?\s*202\d)?|\d{1,2}\s+[A-Za-z]{3,9}(?:\s+202\d)?)/i
  )
  if (namedDateMatch) {
    const candidate = new Date(namedDateMatch[1])
    if (!Number.isNaN(candidate.getTime())) {
      if (candidate.getFullYear() < 2025) {
        candidate.setFullYear(new Date(nowMs).getFullYear())
      }
      return candidate.toISOString()
    }
  }

  // Safe default: 36 hours ahead so newly parsed drives surface cleanly
  return new Date(nowMs + 36 * 3600_000).toISOString()
}

function extractSkills(text: string): string[] {
  const found = new Set<string>()
  const lower = text.toLowerCase()

  for (const skill of KNOWN_SKILLS) {
    const token = skill.toLowerCase()
    if (token.length <= 2) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      if (new RegExp(`(?:^|[\\s,/(;:])${escaped}(?=$|[\\s,/);:])`, 'i').test(text)) {
        found.add(skill)
      }
    } else if (lower.includes(token)) {
      found.add(skill)
    }
  }

  const explicitLine = extractFirstMatch(text, [
    /(?:Required\s*Skills|Tech\s*Stack|Skills|Requirements)[:-]\s*([^\n]+)/i,
  ])
  if (explicitLine) {
    for (const part of explicitLine.split(/[,/|•]+/)) {
      const clean = part.replace(/\.$/, '').trim()
      if (clean.length >= 2 && clean.length <= 28) {
        found.add(clean)
      }
    }
  }

  // Avoid duplicate "OS" + "Operating Systems"
  if (found.has('Operating Systems') && found.has('OS')) {
    found.delete('OS')
  }

  return found.size > 0
    ? Array.from(found).slice(0, 8)
    : ['DSA', 'System Design', 'DBMS', 'Problem Solving']
}

function cleanCompanyName(raw: string): string {
  return raw
    .replace(/^(?:\[.*?\]\s*|Subject:\s*|Fwd:\s*)+/i, '')
    .replace(/\b(?:Campus\s*(?:Hiring|Drive|Placement)|Placement\s*(?:Alert|Drive|Notice)|Hiring\s*Alert|Recruitment)\b.*$/i, '')
    .replace(/[*🚀✨🔥]+/gu, '')
    .trim()
}

export function parsePlacementNoticeLocally(rawText: string): ParsedNoticeResult {
  const text = rawText.trim()

  const companyCandidate = extractFirstMatch(text, [
    /(?:Company|Organization|Recruiter)[:-]\s*([^\n]+)/i,
    /Subject:\s*(?:\[[^\]]+\]\s*)?([A-Z][A-Za-z0-9.& ]{1,36}?)\s*(?:—|-|:|\|)/,
    /^\s*[*🚀🔥]*\s*([A-Z][A-Za-z0-9.& ]{1,32}?)\s+(?:Campus\s+Hiring|Placement|Hiring\s+Alert|Drive|is\s+visiting)/imu,
    /\b([A-Z][A-Za-z0-9.&]{2,24})\s+is\s+(?:visiting|hiring|recruiting)/,
  ])

  const company = companyCandidate
    ? cleanCompanyName(companyCandidate) || 'Campus Recruiter'
    : cleanCompanyName(text.split(/\r?\n/)[0]?.slice(0, 32) ?? 'Campus Recruiter') ||
      'Campus Recruiter'

  const role =
    extractFirstMatch(text, [
      /(?:Role|Position|Profile|Job\s*Title|Designation)[:-]\s*([^\n]+)/i,
      /\bfor\s+the\s+role\s+of\s+([^\n.,]+)/i,
      /\b(SDE[-\s]?[1I]|Software\s+(?:Development\s+)?Engineer(?:\s*\([^)]+\))?|Backend\s+(?:Software\s+)?Engineer(?:\s*\([^)]+\))?|Frontend\s+Engineer|Full\s+Stack\s+(?:Engineer|Developer)|Systems\s*&\s*Embedded\s+Software\s+Engineer|Data\s+Analyst|ML\s+Engineer)\b/i,
    ]) ?? 'Software Development Engineer (SDE-1)'

  const location =
    extractFirstMatch(text, [
      /(?:Location|Work\s*Location|Base)[:-]\s*([^\n]+)/i,
      /\b(Bengaluru|Bangalore|Hyderabad|Pune|Gurugram|Gurgaon|Noida|Mumbai|Chennai|Remote)\b/i,
    ]) ?? 'Bengaluru / Hybrid'

  const { ctcLpa, ctcDisplay } = parseCtcLpa(text)

  const cgpaStr = extractFirstMatch(text, [
    /(?:Min(?:imum)?\s*CGPA|CGPA\s*Cutoff|Cutoff|CGPA)[:\s>=]*([0-9](?:\.\d{1,2})?)/i,
    /([0-9](?:\.\d{1,2})?)\+?\s*CGPA/i,
  ])
  const minCgpa = cgpaStr ? Math.min(10, Math.max(0, Number.parseFloat(cgpaStr))) : 7.0

  let maxBacklogs = 0
  if (/(?:no|zero|0|nil)\s*(?:active\s*)?backlogs?/i.test(text)) {
    maxBacklogs = 0
  } else {
    const backlogStr = extractFirstMatch(text, [
      /(?:Max(?:imum)?\s*(?:Active\s*)?Backlogs?|Active\s*Backlogs?|Backlogs?)[:\s<=]*([0-9])/i,
    ])
    if (backlogStr) {
      maxBacklogs = Number.parseInt(backlogStr, 10)
    }
  }

  const registrationDeadline = parseDeadlineIso(text)
  const linkMatch = text.match(/https?:\/\/[^\s)>"']+/)
  const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'drive'
  const registrationLink =
    linkMatch?.[0] ?? `https://placements.campus.edu/drives/${slug}`

  const skills = extractSkills(text)
  const jdSummary = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4)
    .join(' ')
    .slice(0, 260)

  return {
    company,
    role: role.replace(/\*+/g, '').trim(),
    location: location.replace(/\*+/g, '').trim(),
    ctcLpa,
    ctcDisplay,
    minCgpa,
    maxBacklogs,
    registrationDeadline,
    registrationLink,
    skills,
    jdSummary: jdSummary || `${role} opportunity at ${company}.`,
    source: 'fallback',
  }
}

export async function parsePlacementNotice(
  rawText: string
): Promise<ParsedNoticeResult> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch('/api/parse-jd', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: rawText }),
      signal: controller.signal,
    })

    if (response.ok) {
      const payload = (await response.json()) as {
        configured?: boolean
        data?: Partial<ParsedNoticeResult> | null
      }
      if (payload?.configured && payload.data && payload.data.company) {
        const local = parsePlacementNoticeLocally(rawText)
        const d = payload.data
        const ctcLpa =
          typeof d.ctcLpa === 'number' && Number.isFinite(d.ctcLpa)
            ? d.ctcLpa
            : local.ctcLpa
        return {
          company: d.company || local.company,
          role: d.role || local.role,
          location: d.location || local.location,
          ctcLpa,
          ctcDisplay: d.ctcDisplay || `${ctcLpa} LPA`,
          minCgpa:
            typeof d.minCgpa === 'number' && Number.isFinite(d.minCgpa)
              ? d.minCgpa
              : local.minCgpa,
          maxBacklogs:
            typeof d.maxBacklogs === 'number' && Number.isFinite(d.maxBacklogs)
              ? d.maxBacklogs
              : local.maxBacklogs,
          registrationDeadline:
            d.registrationDeadline && !Number.isNaN(Date.parse(d.registrationDeadline))
              ? d.registrationDeadline
              : local.registrationDeadline,
          registrationLink: d.registrationLink || local.registrationLink,
          skills:
            Array.isArray(d.skills) && d.skills.length > 0
              ? d.skills
              : local.skills,
          jdSummary: d.jdSummary || local.jdSummary,
          source: 'gemini',
        }
      }
    }
  } catch {
    // Fall back silently to client-side parser so offline/static runs have zero errors
  } finally {
    window.clearTimeout(timer)
  }

  return parsePlacementNoticeLocally(rawText)
}
