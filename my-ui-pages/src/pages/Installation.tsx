import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Alert, BodyText, Breadcrumb, HeadingText, RadioSwitch } from '@pk-design/react-tailwind'
import { motion } from 'framer-motion'
import { CodeBlock } from '../components/CodeBlock'

type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun'
type Framework = 'vite' | 'next' | 'react-router'

const add: Record<PackageManager, string> = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add',
}

const toastImport = "import { ToastProvider } from '@pk-design/react-tailwind'"

const frameworks: Record<
  Framework,
  { label: string; css: string; page: string; providers: { file: string; code: string }[] }
> = {
  vite: {
    label: 'Vite',
    css: 'src/index.css',
    page: 'src/App.tsx',
    providers: [
      {
        file: 'src/main.tsx',
        code: `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
${toastImport}
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
)`,
      },
    ],
  },
  next: {
    label: 'Next.js',
    css: 'app/globals.css',
    page: 'app/page.tsx',
    providers: [
      {
        file: 'app/providers.tsx',
        code: `'use client'

import type { ReactNode } from 'react'
${toastImport}

export function Providers({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>
}`,
      },
      {
        file: 'app/layout.tsx',
        code: `import type { ReactNode } from 'react'
import { Providers } from './providers'
import './globals.css'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}`,
      },
    ],
  },
  'react-router': {
    label: 'React Router',
    css: 'app/app.css',
    page: 'app/routes/home.tsx',
    providers: [
      {
        file: 'app/root.tsx',
        code: `import { Outlet } from 'react-router'
${toastImport}
import './app.css'

export default function App() {
  return (
    <ToastProvider>
      <Outlet />
    </ToastProvider>
  )
}`,
      },
    ],
  },
}

const css = `@import 'tailwindcss';
@import '@pk-design/react-tailwind/react-tailwind.css';

/* Let Tailwind find the classes the components use. */
@source '../node_modules/@pk-design/react-tailwind/dist';

/* Switch to dark mode with a "dark" class on <html>. */
@custom-variant dark (&:where(.dark, .dark *));`

const page = `import { Button, Card } from '@pk-design/react-tailwind'

export default function Page() {
  return (
    <Card className="max-w-sm">
      <Button onClick={() => alert('It works')}>Click me</Button>
    </Card>
  )
}`

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-surface-sunken px-1.5 py-0.5 font-mono text-[0.85em] text-fg">
    {children}
  </code>
)

function File({ name, code, language }: { name: string; code: string; language?: string }) {
  return (
    <figure className="space-y-2">
      <figcaption className="font-mono text-xs text-muted">{name}</figcaption>
      <CodeBlock code={code} language={language} />
    </figure>
  )
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="relative grid gap-4 pb-12 last:pb-0 sm:pl-14">
      {/* The line joins this step to the next one. */}
      {n < 4 && (
        <span
          aria-hidden="true"
          className="absolute top-10 bottom-2 left-4 hidden w-px bg-line sm:block"
        />
      )}
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-sm font-semibold text-primary-fg sm:absolute sm:top-0 sm:left-0"
        >
          {n}
        </span>
        <HeadingText level={2} size="xl" weight="semibold" className="sm:leading-8">
          {title}
        </HeadingText>
      </div>
      {children}
    </li>
  )
}

export default function InstallationPage() {
  const [pkgManager, setPkgManager] = useState<PackageManager>('pnpm')
  const [frameworkName, setFrameworkName] = useState<Framework>('vite')
  const framework = frameworks[frameworkName]
  const command = add[pkgManager]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="max-w-4xl space-y-10 px-2 py-4 md:px-4 lg:px-8"
    >
      <header className="space-y-4">
        <Breadcrumb
          items={[
            { key: 'docs', text: 'Docs' },
            { key: 'installation', text: 'Installation' },
          ]}
          render={(item) => (
            <Link
              to="/installation"
              className="text-sm text-muted transition-colors hover:text-primary-fg"
            >
              {item.text}
            </Link>
          )}
        />
        <HeadingText.Title>Installation</HeadingText.Title>
        <BodyText size="lg" className="max-w-[65ch] text-subtle">
          You need a project with React 18 or later and{' '}
          <a
            href="https://tailwindcss.com/docs/installation"
            className="font-medium text-primary-fg underline underline-offset-4"
          >
            Tailwind CSS v4
          </a>{' '}
          already working. TypeScript types are included.
        </BodyText>
      </header>

      <div className="flex flex-wrap gap-x-10 gap-y-5 rounded-xl border border-line bg-surface p-5">
        <div className="space-y-2">
          <p id="framework" className="text-sm font-medium">
            Your framework
          </p>
          <RadioSwitch<Framework>
            aria-labelledby="framework"
            size="sm"
            items={(Object.keys(frameworks) as Framework[]).map((value) => ({
              value,
              label: frameworks[value].label,
            }))}
            selected={frameworkName}
            onChange={setFrameworkName}
          />
        </div>
        <div className="space-y-2">
          <p id="package-manager" className="text-sm font-medium">
            Package manager
          </p>
          <RadioSwitch<PackageManager>
            aria-labelledby="package-manager"
            size="sm"
            items={Object.keys(add) as PackageManager[]}
            selected={pkgManager}
            onChange={setPkgManager}
          />
        </div>
      </div>

      <ol>
        <Step n={1} title="Install the packages">
          <CodeBlock
            code={`${command} @pk-design/react-tailwind @headlessui/react tailwind-merge`}
            language="bash"
          />
          <BodyText size="sm" className="text-subtle">
            Using{' '}
            <Link
              to="/virtualized-data-table"
              className="font-medium text-primary-fg underline underline-offset-4"
            >
              VirtualizedDataTable
            </Link>
            ? Add <Code>react-window@1</Code>, and <Code>@types/react-window@1</Code> for
            TypeScript. Nothing else needs it.
          </BodyText>
        </Step>

        <Step n={2} title="Set up the styles">
          <File name={framework.css} code={css} language="css" />
          <BodyText size="sm" className="max-w-[70ch] text-subtle">
            The <Code>@source</Code> path starts from this CSS file, so adjust it if yours is in a
            deeper folder. If components show up without styles, check this line first.
          </BodyText>
        </Step>

        <Step n={3} title="Use a component">
          <File
            name={framework.page}
            code={frameworkName === 'next' ? `'use client'\n\n${page}` : page}
          />
          {frameworkName === 'next' && (
            <Alert type="info" title="Import components from client files">
              Next.js treats files as server components unless they start with{' '}
              <Code>&apos;use client&apos;</Code>, and these components need the browser.
            </Alert>
          )}
        </Step>

        <Step n={4} title="Add toasts, if you want them">
          <BodyText className="max-w-[70ch] text-subtle">
            Toast messages need one provider around your app. Then call <Code>useToast()</Code>{' '}
            anywhere inside it.
          </BodyText>
          {framework.providers.map((provider) => (
            <File key={provider.file} name={provider.file} code={provider.code} />
          ))}
        </Step>
      </ol>

      <section className="space-y-4 border-t border-line pt-10">
        <HeadingText level={2} size="xl" weight="semibold">
          Keep your bundle small
        </HeadingText>
        <BodyText className="max-w-[70ch] text-subtle">
          Vite, Next.js and Webpack 5 leave out components you don’t import. Button adds about 2.5
          KB gzipped. If your setup doesn’t do this, import each component by its own path:
        </BodyText>
        <CodeBlock code={`import { Button } from '@pk-design/react-tailwind/components/Button'`} />
      </section>

      <nav aria-label="Next steps" className="grid gap-4 pb-8 sm:grid-cols-2">
        {[
          { to: '/colors', title: 'Make it your brand', text: 'Colours, dark mode and tokens' },
          { to: '/button', title: 'Browse the components', text: 'Live examples and every prop' },
        ].map((next) => (
          <Link
            key={next.to}
            to={next.to}
            className="rounded-xl border border-line bg-surface p-5 transition-colors hover:bg-primary-subtle"
          >
            <span className="block font-semibold text-primary-fg">{next.title}</span>
            <span className="text-sm text-subtle">{next.text}</span>
          </Link>
        ))}
      </nav>
    </motion.div>
  )
}
