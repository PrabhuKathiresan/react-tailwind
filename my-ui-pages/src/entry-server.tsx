import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { AppProvider } from './contexts/AppContext'

export { pagePaths, pageTitle, SITE_URL } from './page-meta'

/** The HTML of one page, for utils/prerender.mjs. */
export const render = (path: string) =>
  renderToString(
    <StaticRouter location={path}>
      <AppProvider>
        <App />
      </AppProvider>
    </StaticRouter>,
  )
