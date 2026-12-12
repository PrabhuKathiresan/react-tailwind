import { navSections, pageRoutes } from './components/navigation'

export const SITE_URL = 'https://prabhukathiresan.github.io/react-tailwind'

/** Every page with its own address. */
export const pagePaths = ['/', ...pageRoutes.map((page) => page.path)]

export function pageTitle(path: string) {
  const section = navSections.find((s) => s.items.some((item) => item.path === path))
  const label = section?.items.find((item) => item.path === path)?.label
  if (!section || !label) return 'React-Tailwind: React components for phone and desktop'
  if (['Getting Started', 'Utilities & Hooks'].includes(section.title))
    return `${label} | React-Tailwind`
  return `${label} component for React and Tailwind CSS | React-Tailwind`
}
