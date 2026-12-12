/** Brand colours to try on the home page. White text on each fill is at least 4.5:1 in both modes. */
const brand = (
  primary: string,
  hover: string,
  light: string,
  text: string,
  disabled: string,
  ring = primary,
) => ({
  '--ui-primary': primary,
  '--ui-primary-hover': hover,
  '--ui-primary-ring': ring,
  '--ui-primary-light': light,
  '--ui-primary-text': text,
  '--ui-primary-disabled': disabled,
  '--ui-focus-ring': ring,
})

export const brands = {
  blue: {
    label: 'Blue',
    light: brand('#2563eb', '#1d4ed8', '#eff6ff', '#1d4ed8', '#93c5fd'),
    dark: brand('#2c6cee', '#1d4ed8', '#172554', '#93c5fd', '#1e40af', '#3b82f6'),
  },
  violet: {
    label: 'Violet',
    light: brand('#7c3aed', '#6d28d9', '#f5f3ff', '#6d28d9', '#c4b5fd'),
    dark: brand('#8250ee', '#7c3aed', '#2e1065', '#c4b5fd', '#5b21b6', '#a78bfa'),
  },
  teal: {
    label: 'Teal',
    light: brand('#0f766e', '#115e59', '#f0fdfa', '#115e59', '#5eead4'),
    dark: brand('#0d7f76', '#0f766e', '#042f2e', '#5eead4', '#115e59', '#14b8a6'),
  },
  rose: {
    label: 'Rose',
    light: brand('#be123c', '#9f1239', '#fff1f2', '#9f1239', '#fda4af'),
    dark: brand('#e11d48', '#be123c', '#4c0519', '#fda4af', '#9f1239', '#fb7185'),
  },
}

export type BrandName = keyof typeof brands

const block = (selector: string, values: Record<string, string>) =>
  `${selector} {\n${Object.entries(values)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')}\n}`

export const brandCss = (name: BrandName) =>
  `${block(':root', brands[name].light)}\n\n${block('.dark', brands[name].dark)}`
