import { useEffect, useRef } from 'react'
import { Badge, buildClassName } from '@pk-design/react-tailwind'
import { Link, useLocation } from 'react-router'
import { navSections } from './navigation'

export default function NavList() {
  const location = useLocation()
  const activeRef = useRef<HTMLAnchorElement | null>(null)

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: 'auto',
      })
    }
  }, [location.pathname])

  return (
    <div className="p-4 space-y-6">
      {navSections.map((section) => (
        <div key={section.title} className="space-y-2">
          <h3 className="text-sm font-semibold text-fg px-3">{section.title}</h3>
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <li key={item.path}>
                  <Link
                    ref={isActive ? activeRef : null}
                    to={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    className={buildClassName(
                      'flex items-center justify-between gap-2 px-3 py-1.5 text-sm rounded-md transition-colors duration-150 pointer-coarse:py-2.5',
                      isActive
                        ? 'bg-primary-subtle text-primary-fg font-medium'
                        : 'text-subtle hover:text-fg hover:bg-surface-sunken',
                      item.replacedBy && !isActive && 'text-muted',
                    )}
                  >
                    {item.label}
                    {item.replacedBy && (
                      <Badge theme="warning" size="sm" className="shrink-0 px-1 text-[10px]">
                        Deprecated
                      </Badge>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
