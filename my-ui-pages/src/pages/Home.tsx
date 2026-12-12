import { useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  BodyText,
  Button,
  ButtonGroup,
  Chip,
  ChipGroup,
  HeadingText,
  PinInput,
  QuantityStepper,
  RadioSwitch,
  RangeSlider,
  ToastProvider,
  useToast,
} from '@pk-design/react-tailwind'
import {
  BoldIcon,
  CheckIcon,
  CopyIcon,
  ItalicIcon,
  MoveRightIcon,
  UnderlineIcon,
} from 'lucide-react'
import { CodeBlock } from '../components/CodeBlock'
import { InvoicesDemo } from '../components/InvoicesDemo'
import { navSections } from '../components/navigation'
import { useAppContext } from '../contexts/app-context'
import { brandCss, brands, type BrandName } from './brands'

const INSTALL = 'pnpm add @pk-design/react-tailwind'

const componentSections = navSections
  .filter((s) => !['Getting Started', 'Utilities & Hooks'].includes(s.title))
  .map((s) => ({ ...s, items: s.items.filter((item) => !item.replacedBy) }))
const componentCount = componentSections.reduce((sum, s) => sum + s.items.length, 0)

const facts = [
  {
    title: 'Comfortable on a phone',
    text: 'Small controls get a 44px tap area on touch screens without looking bigger. Text fields stay at 16px, so iOS Safari doesn’t zoom in when someone types.',
  },
  {
    title: 'Dark mode included',
    text: 'Add a dark class and every component follows. The light and dark button in the header switches this page the same way.',
  },
  {
    title: 'You ship what you import',
    text: 'Button adds about 2.5 KB gzipped and DataTable about 9 KB, not counting React, Headless UI and tailwind-merge.',
  },
  {
    title: 'Upgrades without surprises',
    text: 'Props, exports and colour names keep working until a major version. Nearly 800 tests run on every change.',
  },
]

function InstallCommand() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(INSTALL)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button
      onClick={copy}
      theme="secondary"
      variant="outlined"
      size="lg"
      className="max-w-full font-mono text-xs max-sm:px-3"
      aria-label={`Copy install command: ${INSTALL}`}
    >
      <span className="truncate">{INSTALL}</span>
      {copied ? (
        <CheckIcon className="size-4 shrink-0 text-success-fg" />
      ) : (
        <CopyIcon className="size-4 shrink-0" />
      )}
      <span role="status" className="sr-only">
        {copied && 'Copied'}
      </span>
    </Button>
  )
}

function Sample({ name, path, children }: { name: string; path: string; children: ReactNode }) {
  return (
    <div className="flex min-h-44 min-w-0 flex-col justify-between gap-6 bg-surface p-5 sm:p-6">
      <div className="flex flex-1 items-center">{children}</div>
      <Link
        to={path}
        className="self-start text-sm font-medium text-primary-fg underline-offset-4 hover:underline"
      >
        {name}
      </Link>
    </div>
  )
}

function Samples() {
  const { toast } = useToast()
  const [format, setFormat] = useState<string[]>(['bold'])
  const [pin, setPin] = useState('')
  const [quantity, setQuantity] = useState(2)
  const [price, setPrice] = useState([20, 70])
  const [sizes, setSizes] = useState(['Medium'])

  const flip = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

  return (
    <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      <Sample name="ButtonGroup" path="/button-group">
        <ButtonGroup
          label="Text style"
          value={format}
          onChange={(v: string) => setFormat((f) => flip(f, v))}
        >
          <Button iconOnly value="bold" aria-label="Bold">
            <BoldIcon className="size-4" />
          </Button>
          <Button iconOnly value="italic" aria-label="Italic">
            <ItalicIcon className="size-4" />
          </Button>
          <Button iconOnly value="underline" aria-label="Underline">
            <UnderlineIcon className="size-4" />
          </Button>
        </ButtonGroup>
      </Sample>
      <Sample name="PinInput" path="/pin-input">
        <PinInput length={4} value={pin} onChange={setPin} />
      </Sample>
      <Sample name="QuantityStepper" path="/quantity-stepper">
        <QuantityStepper
          label="Quantity"
          value={quantity}
          onChange={setQuantity}
          min={1}
          max={10}
        />
      </Sample>
      <Sample name="RangeSlider" path="/range-slider">
        <RangeSlider
          label="Price"
          containerClass="w-full"
          min={0}
          max={100}
          valueMin={price[0]}
          valueMax={price[1]}
          onChange={(min, max) => setPrice([min, max])}
        />
      </Sample>
      <Sample name="Chip" path="/chip">
        <ChipGroup label="Size" wrap>
          {['Small', 'Medium', 'Large'].map((size) => (
            <Chip
              key={size}
              selected={sizes.includes(size)}
              onClick={() => setSizes((s) => flip(s, size))}
            >
              {size}
            </Chip>
          ))}
        </ChipGroup>
      </Sample>
      <Sample name="Toast" path="/toast">
        <Button
          theme="secondary"
          onClick={() => toast.success('Your changes are saved.', { title: 'Saved' })}
        >
          Save changes
        </Button>
      </Sample>
    </div>
  )
}

export default function HomePage() {
  const { uiMode } = useAppContext()
  const [brandName, setBrandName] = useState<BrandName>('blue')

  const brandSwitch = (
    <RadioSwitch<BrandName>
      label="Brand colour"
      size="sm"
      selected={brandName}
      onChange={setBrandName}
      items={(Object.keys(brands) as BrandName[]).map((value) => ({
        value,
        label: brands[value].label,
      }))}
    />
  )

  return (
    <div className="bg-surface text-fg" style={brands[brandName][uiMode] as CSSProperties}>
      <section className="bg-primary-subtle transition-colors duration-300 dark:bg-primary-subtle/40">
        <div className="mx-auto max-w-7xl px-5 pt-12 pb-12 sm:px-8 lg:pt-16 lg:pb-16">
          <InvoicesDemo
            intro={
              <div className="space-y-6 lg:space-y-8 lg:pb-4">
                <HeadingText
                  level={1}
                  size="5xl"
                  weight="bold"
                  className="max-w-[14ch] text-[2.75rem] leading-[1.02] tracking-[-0.035em] text-balance sm:text-6xl sm:leading-none xl:text-[5.25rem] xl:leading-[0.98]"
                >
                  One React library for phone and desktop
                </HeadingText>
                <BodyText size="lg" className="max-w-[52ch] text-subtle text-pretty">
                  {componentCount} typed components for React and Tailwind CSS v4, from tap-friendly
                  lists to full data tables. Light, dark and in your own colours.
                </BodyText>
                <div className="flex flex-wrap items-center gap-3">
                  <Button as={Link} to="/installation" theme="primary" size="lg">
                    Get started
                    <MoveRightIcon className="size-4" />
                  </Button>
                  <InstallCommand />
                </div>
              </div>
            }
            controls={
              <div className="space-y-3">
                <BodyText size="sm" weight="medium" className="text-primary-fg">
                  Pick a colour, then mark an invoice paid.
                </BodyText>
                {brandSwitch}
              </div>
            }
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-5 py-16 sm:px-8 lg:space-y-28 lg:py-24">
        <section className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-12">
          <div className="space-y-5">
            <HeadingText level={2} size="3xl" weight="bold" className="text-balance">
              Your brand is a few lines of CSS
            </HeadingText>
            <BodyText className="max-w-[60ch] text-subtle">
              Every colour is a CSS variable. Set yours once and the buttons, selected states and
              focus rings follow, in light and dark.
            </BodyText>
            {brandSwitch}
            <p>
              <Link
                to="/colors"
                className="text-sm font-medium text-primary-fg underline-offset-4 hover:underline"
              >
                See all colours and tokens
              </Link>
            </p>
          </div>
          <CodeBlock code={brandCss(brandName)} language="css" className="min-w-0" />
        </section>

        <section className="space-y-8">
          <HeadingText level={2} size="3xl" weight="bold">
            Try a few
          </HeadingText>
          <ToastProvider placement="top-right">
            <Samples />
          </ToastProvider>
        </section>

        <section className="space-y-8">
          <HeadingText level={2} size="3xl" weight="bold" className="text-balance">
            The details are already handled
          </HeadingText>
          <dl className="grid gap-x-12 border-b border-line sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.title} className="space-y-2 border-t border-line py-6">
                <dt className="text-lg font-semibold">{fact.title}</dt>
                <dd className="max-w-[60ch] leading-7 text-subtle">{fact.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="space-y-8">
          <HeadingText level={2} size="3xl" weight="bold">
            All {componentCount} components
          </HeadingText>
          <div className="columns-2 gap-x-8 lg:columns-4">
            {componentSections.map((section) => (
              <div key={section.title} className="mb-8 break-inside-avoid">
                <HeadingText level={3} size="md" weight="semibold" className="mb-2">
                  {section.title}
                </HeadingText>
                <ul>
                  {section.items.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className="block py-1.5 text-sm text-subtle underline-offset-4 hover:text-primary-fg hover:underline pointer-coarse:py-2.5"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="bg-primary text-white transition-colors duration-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-12 gap-y-6 px-5 py-14 sm:px-8 lg:py-20">
          <h2 className="max-w-[20ch] text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Put your first component on screen today
          </h2>
          <Button as={Link} to="/installation" theme="secondary" size="lg">
            Read the installation guide
            <MoveRightIcon className="size-4" />
          </Button>
        </div>
      </section>
    </div>
  )
}
