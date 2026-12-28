import React from 'react'
import { render, screen } from '@testing-library/react'
import { LabelsProvider } from './LabelsProvider'
import { ConfirmSheet } from '../ConfirmSheet'
import { ListView } from '../ListView'
import { QuantityStepper } from '../QuantityStepper'

const sheet = (props: { cancelLabel?: string } = {}) => (
  <ConfirmSheet
    isOpen
    title="Delete?"
    description="It goes for good."
    confirmLabel="Delete"
    onConfirm={jest.fn()}
    onCancel={jest.fn()}
    {...props}
  />
)

const list = (
  <ListView
    items={[{ id: 'a' }]}
    isLoading={false}
    emptyTitle="None"
    renderItem={(row) => <div key={row.id}>{row.id}</div>}
    loadMore={{
      shown: 1,
      total: 3,
      pageSize: 25,
      hasMore: true,
      isLoadingMore: false,
      onLoadMore: jest.fn(),
      noun: 'பில்',
    }}
  />
)

describe('LabelsProvider', () => {
  it('leaves the components in English without a provider', () => {
    render(sheet())
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
  })

  it("puts its labels in the components' own text, values included", () => {
    render(
      <LabelsProvider
        labels={{
          cancel: 'ரத்து',
          increaseQuantity: 'அளவைக் கூட்டு',
          listCount: (shown, total, noun) => `${total} ${noun}களில் ${shown}`,
          showNMore: (count) => `மேலும் ${count}`,
        }}
      >
        {sheet()}
        <QuantityStepper value={1} onChange={jest.fn()} />
        {list}
      </LabelsProvider>,
    )
    expect(screen.getByRole('button', { name: 'ரத்து' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'அளவைக் கூட்டு' })).toBeInTheDocument()
    expect(screen.getByText('3 பில்களில் 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'மேலும் 2' })).toBeInTheDocument()
    // Not translated: still English.
    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeInTheDocument()
  })

  it("lets a component's own label win", () => {
    render(
      <LabelsProvider labels={{ cancel: 'ரத்து' }}>
        {sheet({ cancelLabel: 'Keep' })}
      </LabelsProvider>,
    )
    expect(screen.getByRole('button', { name: 'Keep' })).toBeInTheDocument()
  })
})
