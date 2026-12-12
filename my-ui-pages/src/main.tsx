import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { AppProvider } from './contexts/AppContext.tsx'

// The same build is served at /react-tailwind/ and, archived, at /react-tailwind/v/<version>/.
const base = window.location.pathname.match(/^\/react-tailwind(\/v\/[^/]+)?(?=\/|$)/)?.[0] ?? ''

// Links from when pages lived behind a hash: /react-tailwind/#/button.
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(null, '', base + window.location.hash.slice(1))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={base || '/'}>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
