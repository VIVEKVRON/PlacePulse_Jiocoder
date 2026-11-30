import type { IncomingMessage, ServerResponse } from 'node:http'

export interface ParsedNoticeBody {
  company?: string
  role?: string
  location?: string
  ctcLpa?: number
  ctcDisplay?: string
  minCgpa?: number
  maxBacklogs?: number
  registrationDeadline?: string
  registrationLink?: string
  skills?: string[]
  jdSummary?: string
}

export interface ParseJdResponsePayload {
  status: number
  body: Record<string, unknown>
}

export async function parseNoticeTextWithGemini(
  text: unknown,
  explicitApiKey?: string
): Promise<ParseJdResponsePayload> {
  if (!text || typeof text !== 'string' || !text.trim()) {
    return {
      status: 400,
      body: { error: 'Missing placement notice text' },
    }
  }

  const apiKey = (explicitApiKey ?? process.env.GEMINI_API_KEY)?.trim()
  if (!apiKey) {
    // Return 200 with configured=false so the client falls back cleanly with zero browser console errors
    return {
      status: 200,
      body: { configured: false, fallback: true, data: null },
    }
  }

  try {
    const prompt = `Extract structured campus placement drive details from the notice below.
Current ISO timestamp: ${new Date().toISOString()}.
Return ONLY valid JSON matching these keys:
{
  "company": string,
  "role": string,
  "location": string,
  "ctcLpa": number,
  "ctcDisplay": string,
  "minCgpa": number,
  "maxBacklogs": number,
  "registrationDeadline": string (ISO-8601 timestamp),
  "registrationLink": string,
  "skills": string[],
  "jdSummary": string (1-2 concise sentences)
}

Notice:
${text}`

    const GEMINI_MODELS = [
      'gemini-flash-lite-latest',
      'gemini-3.8-flash',
      'gemini-flash-latest',
    ] as const

    for (const model of GEMINI_MODELS) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
        const geminiResponse = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(4500),
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.1,
            },
          }),
        })

        if (!geminiResponse.ok) {
          continue
        }

        const geminiJson = (await geminiResponse.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> }
          }>
        }
        const contentText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text
        if (!contentText) {
          continue
        }

        const parsed = JSON.parse(contentText) as ParsedNoticeBody
        return {
          status: 200,
          body: { configured: true, fallback: false, model, data: parsed },
        }
      } catch {
        continue
      }
    }

    return {
      status: 200,
      body: { configured: false, fallback: true, data: null },
    }
  } catch {
    return {
      status: 200,
      body: { configured: false, fallback: true, data: null },
    }
  }
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
  return await new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')))
    req.on('error', reject)
  })
}

export async function handleParseJdRequest(
  req: IncomingMessage,
  res: ServerResponse,
  explicitApiKey?: string
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  try {
    const rawBody = await readRequestBody(req)
    const { text } = JSON.parse(rawBody || '{}') as { text?: unknown }
    const result = await parseNoticeTextWithGemini(text, explicitApiKey)
    sendJson(res, result.status, result.body)
  } catch {
    sendJson(res, 200, { configured: false, fallback: true, data: null })
  }
}
