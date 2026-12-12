import { Link } from 'react-router'

const linkClass = 'hover:text-primary-fg underline-offset-4 hover:underline'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface text-sm text-muted">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-6 sm:px-8">
        <p>
          MIT licensed. Made by{' '}
          <a href="https://github.com/PrabhuKathiresan" className={linkClass}>
            @PrabhuKathiresan
          </a>
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/installation" className={linkClass}>
            Installation
          </Link>
          <a href="https://github.com/PrabhuKathiresan/react-tailwind" className={linkClass}>
            GitHub
          </a>
          <a href="https://www.npmjs.com/package/@pk-design/react-tailwind" className={linkClass}>
            npm
          </a>
        </nav>
      </div>
    </footer>
  )
}
