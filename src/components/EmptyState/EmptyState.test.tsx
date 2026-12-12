import React from 'react'
import { render, screen } from '@testing-library/react'
import { EmptyState } from './index'

describe('EmptyState', () => {
  it('centres its title and description, so both stay centred when they wrap', () => {
    render(<EmptyState title="No matching results" description="Try a wider date range." />)
    expect(screen.getByRole('heading', { name: 'No matching results' })).toHaveClass('text-center')
    expect(screen.getByText('Try a wider date range.')).toHaveClass('text-center')
  })
})
