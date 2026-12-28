# @pk-design/react-tailwind

A modern, production-ready React + TailwindCSS component library.  
Fully typed with TypeScript, built for scalability, and easy to integrate.

---

## 🚀 Live Documentation & Demo

👉 **[View Full Documentation & Live Demo](https://prabhukathiresan.github.io/react-tailwind/)**

---

## 📦 Installation

```bash
# Using npm
npm install @pk-design/react-tailwind

# Or using pnpm
pnpm add @pk-design/react-tailwind

# Or using yarn
yarn add @pk-design/react-tailwind
```

## 🌐 Translating the components' own text

The components write some text themselves: button names such as Close and Search, screen reader labels, and empty and loading states. It's English by default. To translate it, wrap the app in `LabelsProvider` and pass any of the labels; the rest stay English. Labels with a value are functions, so a translation can place the value where its grammar needs it. A component's own label prop (`cancelLabel`, `emptyMessage`, …) still wins.

```tsx
import { LabelsProvider } from '@pk-design/react-tailwind'
;<LabelsProvider
  labels={{
    cancel: 'ரத்து',
    search: 'தேடு',
    showNMore: (count) => `மேலும் ${count}`,
  }}
>
  <App />
</LabelsProvider>
```

`DEFAULT_LABELS` lists every label and its English text.
