import { buildClassName } from '@pk-design/react-tailwind'

export function LogoText({ className }: { className?: string }) {
  return <span className={buildClassName('text-fg', className)}>React-Tailwind</span>
}
