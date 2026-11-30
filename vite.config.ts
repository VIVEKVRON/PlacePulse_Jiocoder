import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { handleParseJdRequest } from './server/geminiParse.ts'

function parseJdDevMiddleware(geminiApiKey?: string): Plugin {
  return {
    name: 'placepulse-parse-jd-middleware',
    configureServer(server) {
      server.middlewares.use('/api/parse-jd', (req, res, next) => {
        if (req.method === 'POST') {
          void handleParseJdRequest(req, res, geminiApiKey)
          return
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  const geminiApiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY

  return {
    plugins: [react(), tailwindcss(), parseJdDevMiddleware(geminiApiKey)],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
  }
})
