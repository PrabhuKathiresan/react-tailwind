import { Link } from 'react-router'
import { Button, TextContent } from '@pk-design/react-tailwind'
import ReactTailwindIcon from '../icons/ReactTailwindIcon'
import { LogoText } from './LogoText'
import { MenuIcon, MoonStarIcon, SearchIcon, SunIcon } from 'lucide-react'
import { useAppContext } from '../contexts/app-context'
import GithubLogo from '../assets/github.svg?react'
import { useEffect, useState } from 'react'
import { SearchModal } from './SearchModal'
import { VersionSwitcher } from './VersionSwitcher'

export default function Header() {
  const { setExpanded, uiMode, toggleUiMode } = useAppContext()
  const [searchOpen, setSearchOpen] = useState(false)

  const uiModeBtn = (
    <Button
      theme="secondary"
      variant="plain"
      iconOnly
      aria-label={uiMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => toggleUiMode()}
    >
      {uiMode === 'dark' ? <SunIcon size={20} /> : <MoonStarIcon size={20} />}
    </Button>
  )

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <header className="fixed left-0 right-0 top-0 z-50 bg-surface border-b border-line">
      <div className="w-full px-4 sm:px-8 flex items-center justify-between h-15">
        <div className="flex gap-1">
          <ReactTailwindIcon />
          <Link to="/" className="flex items-center space-x-2 font-semibold text-lg tracking-tight">
            <LogoText />
          </Link>
        </div>

        {/* Nav */}
        <nav className="items-center gap-4 hidden md:flex shrink-0">
          <Button theme="secondary" size="sm" onClick={() => setSearchOpen(true)}>
            <SearchIcon className="size-4" />
            <TextContent className="text-muted">Search</TextContent>
            <kbd className="font-sans text-xs text-muted">⌘K</kbd>
          </Button>
          <Link to="/installation" className="text-sm font-medium hover:text-primary-fg">
            Docs
          </Link>
          <div className="w-px h-6 bg-line" />
          <VersionSwitcher />
          <div className="flex items-center gap-2">
            {uiModeBtn}
            <Button
              as="a"
              href="https://github.com/PrabhuKathiresan/react-tailwind"
              target="_blank"
              theme="secondary"
              variant="plain"
              iconOnly
              aria-label="GitHub"
            >
              <GithubLogo className="fill-gray-800 dark:fill-gray-200 size-5" />
            </Button>
          </div>
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <Button
            theme="secondary"
            variant="plain"
            iconOnly
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
          >
            <SearchIcon size={20} />
          </Button>
          {uiModeBtn}
          <Button
            variant="plain"
            theme="secondary"
            size="sm"
            rounded
            iconOnly
            onClick={() => setExpanded(true)}
            aria-label="Open menu"
          >
            <MenuIcon className="size-6" />
          </Button>
        </div>
      </div>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}
