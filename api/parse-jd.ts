import type { IncomingMessage, ServerResponse } from 'node:http'
import { handleParseJdRequest } from '../server/geminiParse.ts'

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handleParseJdRequest(req, res)
}
