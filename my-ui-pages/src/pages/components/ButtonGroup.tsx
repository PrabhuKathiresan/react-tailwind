import { useState } from 'react'
import { Button, ButtonGroup, Dropdown } from '@pk-design/react-tailwind'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  IndianRupee,
  Italic,
  Printer,
  Underline,
} from 'lucide-react'
import { DocsPageLayout } from '../../components/DocsPageLayout'

export default function ButtonGroupDocsPage() {
  const [align, setAlign] = useState('left')
  const [format, setFormat] = useState<string[]>(['bold'])

  const toggleFormat = (itemVal: string) => {
    setFormat((prev) =>
      prev.includes(itemVal) ? prev.filter((v) => v !== itemVal) : [...prev, itemVal],
    )
  }

  const examples = [
    {
      title: 'Formatting Toolbar (Several On)',
      description:
        'Pass an array as `value` when each button turns on and off by itself. Buttons that are on look pressed in.',
      render: (
        <ButtonGroup label="Text style" value={format} onChange={toggleFormat}>
          <Button value="bold" iconOnly aria-label="Bold">
            <Bold className="size-4" />
          </Button>
          <Button value="italic" iconOnly aria-label="Italic">
            <Italic className="size-4" />
          </Button>
          <Button value="underline" iconOnly aria-label="Underline">
            <Underline className="size-4" />
          </Button>
        </ButtonGroup>
      ),
      code: `
const [format, setFormat] = useState(['bold'])

<ButtonGroup label="Text style" value={format} onChange={toggleFormat}>
  <Button value="bold" iconOnly aria-label="Bold"><Bold className="size-4" /></Button>
  <Button value="italic" iconOnly aria-label="Italic"><Italic className="size-4" /></Button>
  <Button value="underline" iconOnly aria-label="Underline"><Underline className="size-4" /></Button>
</ButtonGroup>`,
    },
    {
      title: 'One at a Time',
      description:
        'Pass a single `value` when turning one tool on turns the others off. `variant` also takes `outlined` and `plain`, for a lighter toolbar.',
      render: (
        <div className="flex flex-wrap gap-4">
          {(['default', 'outlined', 'plain'] as const).map((variant) => (
            <ButtonGroup
              key={variant}
              label={`Alignment, ${variant}`}
              variant={variant}
              value={align}
              onChange={setAlign}
            >
              <Button value="left" iconOnly aria-label="Align left">
                <AlignLeft className="size-4" />
              </Button>
              <Button value="center" iconOnly aria-label="Align center">
                <AlignCenter className="size-4" />
              </Button>
              <Button value="right" iconOnly aria-label="Align right">
                <AlignRight className="size-4" />
              </Button>
            </ButtonGroup>
          ))}
        </div>
      ),
      code: `
const [align, setAlign] = useState('left')

<ButtonGroup label="Alignment" variant="outlined" value={align} onChange={setAlign}>
  <Button value="left" iconOnly aria-label="Align left"><AlignLeft className="size-4" /></Button>
  <Button value="center" iconOnly aria-label="Align center"><AlignCenter className="size-4" /></Button>
  <Button value="right" iconOnly aria-label="Align right"><AlignRight className="size-4" /></Button>
</ButtonGroup>`,
    },
    {
      title: 'Split Button with Dropdown',
      description: 'Combine a primary action button with an attached dropdown menu.',
      render: (
        <ButtonGroup>
          <Button theme="primary">Save Changes</Button>
          <Dropdown
            width="sm"
            anchor="bottom end"
            triggerButton={
              <Button theme="primary" iconOnly aria-label="More save options">
                <ChevronDown className="size-4" />
              </Button>
            }
            items={[
              { id: 'draft', label: 'Save as Draft' },
              { id: 'template', label: 'Save as Template', divider: true },
              { id: 'publish', label: 'Save & Publish' },
            ]}
          />
        </ButtonGroup>
      ),
      code: `
<ButtonGroup>
  <Button theme="primary">Save Changes</Button>
  <Dropdown
    anchor="bottom end"
    triggerButton={
      <Button theme="primary" iconOnly aria-label="Options">
        <ChevronDown className="size-4" />
      </Button>
    }
    items={[
      { id: 'draft', label: 'Save as Draft' },
      { id: 'template', label: 'Save as Template', divider: true },
      { id: 'publish', label: 'Save & Publish' },
    ]}
  />
</ButtonGroup>`,
    },
    {
      title: 'Action Buttons',
      description: 'Join related action controls into a single joined unit.',
      render: (
        <ButtonGroup label="Payment actions">
          <Button iconOnly aria-label="Amount in rupees">
            <IndianRupee className="size-4" />
          </Button>
          <Button iconOnly aria-label="Print">
            <Printer className="size-4" />
          </Button>
        </ButtonGroup>
      ),
      code: `
<ButtonGroup label="Payment actions">
  <Button iconOnly aria-label="Amount in rupees">
    <IndianRupee className="size-4" />
  </Button>
  <Button iconOnly aria-label="Print">
    <Printer className="size-4" />
  </Button>
</ButtonGroup>`,
    },
    {
      title: 'Group Disabled State',
      description: 'Pass "disabled" to the group to disable every child button at once.',
      render: (
        <ButtonGroup disabled label="Disabled actions">
          <Button>Save</Button>
          <Button>Preview</Button>
          <Button>Publish</Button>
        </ButtonGroup>
      ),
      code: `
<ButtonGroup disabled>
  <Button>Save</Button>
  <Button>Preview</Button>
  <Button>Publish</Button>
</ButtonGroup>`,
    },
  ]

  return (
    <DocsPageLayout
      component="ButtonGroup"
      description="Use it for a toolbar: related buttons joined into one control, where each is an action or turns on and off. To choose one value in a form or filter, use RadioSwitch. Supports split buttons with dropdowns, group disabled propagation, horizontal or vertical orientation, and pill rounding."
      playground={{
        render: (props) => (
          <ButtonGroup {...props}>
            <Button>One</Button>
            <Button>Two</Button>
            <Button>Three</Button>
          </ButtonGroup>
        ),
        initialProps: { theme: 'secondary', variant: 'default', size: 'md' },
      }}
      examples={examples}
    />
  )
}
