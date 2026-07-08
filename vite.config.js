import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Mount the same generation handler at /api/generate during `vite dev`, so the
// loop is testable in local preview (Vercel serves api/generate.js in prod).
function apiDevServer() {
  return {
    name: 'konpo-api-dev',
    configureServer(server) {
      server.middlewares.use('/api/generate', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        let body = ''
        req.on('data', (c) => (body += c))
        req.on('end', async () => {
          try {
            const { generate, probe } = await server.ssrLoadModule('/api/_core.mjs')
            const { subject, mode, register } = JSON.parse(body || '{}')
            const s = (subject || '').toString().slice(0, 400)
            const result = mode === 'probe'
              ? await probe(s, (register || 'headline').toString())
              : await generate(s)
            res.setHeader('content-type', 'application/json')
            res.end(JSON.stringify(result))
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: 'generation failed', detail: String(err?.message || err) }))
          }
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // load .env (ANTHROPIC_API_KEY) into process.env so the dev API middleware
  // sees it — mirrors how Vercel injects the env var into the prod function.
  const env = loadEnv(mode, process.cwd(), '')
  if (env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY) {
    process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY
  }
  return {
    plugins: [react(), apiDevServer()],
    server: { port: 5333, strictPort: true },
  }
})
