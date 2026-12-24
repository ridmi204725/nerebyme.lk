import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

<<<<<<< HEAD
// Facebook / Apple sign-in only work on https pages, so the dev server runs on https://localhost:5173
// (self-signed certificate: click "Advanced -> Proceed to localhost" once in the browser).
// If the optional plugin is not installed the dev server simply falls back to plain http.
let sslPlugins = []
try {
  const mod = await import('@vitejs/plugin-basic-ssl')
  sslPlugins = [mod.default()]
} catch (e) {
  console.warn('[vite] @vitejs/plugin-basic-ssl not found - running on http. Run: npm install')
}

=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
<<<<<<< HEAD
    ...sslPlugins,
  ],
  server: {
    host: true,
    port: 5173,
    https: sslPlugins.length > 0
=======
  ],
  server: {
    host: true,
    port: 5173
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
  },
  assetsInclude: ['**/*.lottie'],
})
