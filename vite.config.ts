import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import type { IncomingMessage, ServerResponse } from 'http'
import { verifyServerLogin, type AuthEnv } from './server/verifyAuth.ts'

function localAuthMiddleware(env: AuthEnv) {
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url !== '/api/auth/login' || req.method !== 'POST') {
      next()
      return
    }

    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', async () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        const parsed = JSON.parse(raw) as { identifier?: string; password?: string }
        const result = await verifyServerLogin(
          typeof parsed.identifier === 'string' ? parsed.identifier : '',
          typeof parsed.password === 'string' ? parsed.password : '',
          env
        )

        res.setHeader('Content-Type', 'application/json')
        if (!result.configured) {
          res.statusCode = 503
          res.end(
            JSON.stringify({
              ok: false,
              unconfigured: true,
              error: 'Authentication secrets are not configured in .env.local.',
            })
          )
          return
        }
        if (!result.ok) {
          res.statusCode = 401
          res.end(JSON.stringify({ ok: false, error: 'Invalid credentials.' }))
          return
        }

        res.statusCode = 200
        res.end(JSON.stringify({ ok: true, userId: 'usr-001' }))
      } catch {
        res.statusCode = 400
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: false, error: 'Invalid request body.' }))
      }
    })
  }
}

function hacklabLocalAuthPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), 'HACKLAB_') as AuthEnv
  const handler = localAuthMiddleware(env)
  return {
    name: 'hacklab-local-auth',
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), hacklabLocalAuthPlugin(mode)],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
}))
