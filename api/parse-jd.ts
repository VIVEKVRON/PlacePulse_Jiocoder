import { parseNoticeTextWithGemini } from '../server/geminiParse.js'

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { text?: unknown }
    const result = await parseNoticeTextWithGemini(body?.text)
    return Response.json(result.body, { status: result.status })
  } catch {
    return Response.json(
      { configured: false, fallback: true, data: null },
      { status: 200 }
    )
  }
}

export async function GET(): Promise<Response> {
  return Response.json({ error: 'Method not allowed' }, { status: 405 })
}
