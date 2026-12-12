/// <reference types="node" />
import { readFileSync } from 'fs'
import { join } from 'path'

const css = readFileSync(join(__dirname, '../src/styles/tokens.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
)

const variables = (selector: RegExp): Record<string, string> =>
  Object.fromEntries(
    [...(css.match(selector)?.[1] ?? '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [
      m[1],
      m[2].trim(),
    ]),
  )

const light = variables(/:root\s*\{([^}]*)\}/)
const dark = { ...light, ...variables(/\.dark\s*\{([^}]*)\}/) }

// WCAG 2 relative luminance and contrast ratio.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe.each([
  ['light', light],
  ['dark', dark],
])('%s tokens', (_mode, tokens) => {
  it.each(['primary', 'primary-hover', 'danger', 'danger-hover', 'info'])(
    'white text on %s meets 4.5:1',
    (name) => {
      expect(contrast('#ffffff', tokens[`--ui-${name}`])).toBeGreaterThanOrEqual(4.5)
    },
  )

  it.each(['success', 'warning'])('gray-900 text on %s meets 4.5:1', (name) => {
    expect(contrast('#111827', tokens[`--ui-${name}`])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(['primary', 'danger', 'success', 'warning', 'info'])(
    '%s text on its own tint meets 4.5:1',
    (name) => {
      expect(
        contrast(tokens[`--ui-${name}-text`], tokens[`--ui-${name}-light`]),
      ).toBeGreaterThanOrEqual(4.5)
    },
  )

  it.each(['canvas', 'surface', 'surface-raised', 'surface-muted', 'field'])(
    'muted text on %s meets 4.5:1',
    (name) => {
      expect(contrast(tokens['--ui-text-muted'], tokens[`--ui-bg-${name}`])).toBeGreaterThanOrEqual(
        4.5,
      )
    },
  )

  it.each(['primary', 'danger', 'info'])('%s stands out 3:1 from a raised surface', (name) => {
    expect(
      contrast(tokens[`--ui-${name}`], tokens['--ui-bg-surface-raised']),
    ).toBeGreaterThanOrEqual(3)
  })
})
