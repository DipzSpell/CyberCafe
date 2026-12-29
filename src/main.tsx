import React from 'react'
import ReactDOM from 'react-dom/client'
import { inject } from '@vercel/analytics'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Visitor count: Vercel Web Analytics, no cookies. Only a build made on Vercel
// carries the config, so visits to localhost and local builds are not counted.
const analytics = import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG as string | undefined
if (import.meta.env.PROD && __ON_VERCEL__) inject({ mode: 'production' }, analytics)
