import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// En développement : /projets/<nom>/ affiche public/projets/<nom>/index.html
// (démos des réalisations). En production, c'est Django qui s'en charge.
const demosProjets = {
  name: 'demos-projets',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = (req.url || '').split('?')[0]
      if (/^\/projets\/[\w-]+\/?$/.test(url)) {
        if (!url.endsWith('/')) {
          res.statusCode = 301
          res.setHeader('Location', url + '/')
          return res.end()
        }
        req.url = url + 'index.html'
      }
      next()
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), demosProjets],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['optinet.ginolux.com'],
  },
})
