import type { Drive } from '@/types/placement'

export interface ResumeMatchResult {
  score: number
  matched: string[]
  missing: string[]
  summary: string
}

const SKILL_ALIASES: Record<string, string[]> = {
  react: ['react', 'reactjs', 'react.js', 'next.js', 'nextjs'],
  typescript: ['typescript', 'ts'],
  javascript: ['javascript', 'js', 'es6'],
  'node.js': ['node', 'nodejs', 'node.js', 'express'],
  python: ['python', 'fastapi', 'django', 'flask'],
  java: ['java', 'spring', 'spring boot', 'springboot'],
  go: ['golang', 'go'],
  'c++': ['c++', 'cpp'],
  dsa: ['dsa', 'algorithms', 'data structures', 'leetcode', 'competitive programming'],
  'system design': ['system design', 'distributed systems', 'microservices', 'lld', 'hld', 'scalability'],
  os: ['operating systems', 'os', 'multithreading', 'concurrency', 'linux', 'kernel'],
  dbms: ['dbms', 'sql', 'postgresql', 'postgres', 'mysql', 'database'],
  postgresql: ['postgresql', 'postgres', 'sql'],
  redis: ['redis', 'caching', 'cache'],
  kafka: ['kafka', 'event-driven', 'message queue'],
  docker: ['docker', 'containers', 'containerization'],
  kubernetes: ['kubernetes', 'k8s'],
  aws: ['aws', 'cloud', 's3', 'ec2', 'lambda'],
  'rest apis': ['rest', 'rest api', 'rest apis', 'restful', 'api'],
  graphql: ['graphql'],
  networking: ['computer networks', 'tcp/ip', 'http', 'networking'],
  cuda: ['cuda', 'gpu', 'parallel computing'],
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function termPresentInText(term: string, textLower: string): boolean {
  const normalized = normalizeToken(term)
  const candidates = SKILL_ALIASES[normalized] ?? [normalized]

  return candidates.some((candidate) => {
    if (candidate.length <= 2 && /^[a-z0-9]+$/.test(candidate)) {
      return new RegExp(`\\b${escapeRegex(candidate)}\\b`, 'i').test(textLower)
    }
    return textLower.includes(candidate)
  })
}

export function evaluateResumeMatch(
  resumeText: string,
  drive: Pick<Drive, 'skills' | 'jdSummary' | 'role'>
): ResumeMatchResult {
  const cleanedResume = resumeText.trim()
  const keywords = Array.from(new Set(drive.skills.map((s) => s.trim()).filter(Boolean)))

  if (keywords.length === 0) {
    return {
      score: cleanedResume.length > 0 ? 75 : 0,
      matched: [],
      missing: [],
      summary: 'No explicit skill keywords listed on this drive.',
    }
  }

  if (!cleanedResume) {
    return {
      score: 0,
      matched: [],
      missing: keywords,
      summary: 'Paste your resume bullets above to benchmark keyword coverage.',
    }
  }

  const textLower = normalizeToken(cleanedResume)
  const matched: string[] = []
  const missing: string[] = []

  for (const skill of keywords) {
    if (termPresentInText(skill, textLower)) {
      matched.push(skill)
    } else {
      missing.push(skill)
    }
  }

  // Add slight bonus for impact/quantified metrics in resume bullets
  const baseRatio = matched.length / keywords.length
  const hasMetrics = /\b\d+(?:\.\d+)?(%|x|ms|s|k|m|users|requests)\b/i.test(cleanedResume)
  const bonus = hasMetrics && matched.length > 0 ? 6 : 0
  const score = Math.min(100, Math.round(baseRatio * 94 + bonus))

  let summary = `Strong alignment across ${matched.length} of ${keywords.length} required skills.`
  if (score < 45) {
    summary = `Low overlap (${matched.length}/${keywords.length}). Add bullets highlighting ${missing.slice(0, 3).join(', ')}.`
  } else if (score < 75) {
    summary = `Moderate overlap (${matched.length}/${keywords.length}). Consider weaving in ${missing.slice(0, 2).join(' and ')}.`
  }

  return {
    score,
    matched,
    missing,
    summary,
  }
}
