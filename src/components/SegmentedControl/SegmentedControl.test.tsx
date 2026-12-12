import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { SegmentedControl } from './SegmentedControl'

describe('SegmentedControl', () => {
  const options = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month', disabled: true },
  ]

  it('renders options correctly', () => {
    render(<SegmentedControl options={options} value="day" onChange={jest.fn()} />)
    expect(screen.getByText('Day')).toBeInTheDocument()
    expect(screen.getByText('Week')).toBeInTheDocument()
    expect(screen.getByText('Month')).toBeInTheDocument()
  })

  it('highlights the selected option', () => {
    render(<SegmentedControl options={options} value="week" onChange={jest.fn()} />)
    const weekBtn = screen.getByTestId('segmented-option-week')
    expect(weekBtn).toHaveAttribute('aria-checked', 'true')
  })

  it('calls onChange when clicking an option', () => {
    const handleChange = jest.fn()
    render(<SegmentedControl options={options} value="day" onChange={handleChange} />)
    fireEvent.click(screen.getByText('Week'))
    expect(handleChange).toHaveBeenCalledWith('week')
  })

  it('does not call onChange when option is disabled', () => {
    const handleChange = jest.fn()
    render(<SegmentedControl options={options} value="day" onChange={handleChange} />)
    fireEvent.click(screen.getByText('Month'))
    expect(handleChange).not.toHaveBeenCalled()
  })

  it('navigates with keyboard arrow keys', () => {
    const handleChange = jest.fn()
    render(<SegmentedControl options={options} value="day" onChange={handleChange} />)
    const dayBtn = screen.getByTestId('segmented-option-day')
    fireEvent.keyDown(dayBtn, { key: 'ArrowRight' })
    expect(handleChange).toHaveBeenCalledWith('week')
  })

  it('keeps labels on one line, with tight side padding when full width', () => {
    render(
      <SegmentedControl
        options={[
          { label: 'Due (27)', value: 'due' },
          { label: 'Paid (31)', value: 'paid' },
        ]}
        value="due"
        onChange={() => {}}
        fullWidth
      />,
    )
    const option = screen.getByTestId('segmented-option-due')
    expect(option).toHaveClass('flex-1', 'min-w-0', 'px-1.5')
    expect(option).not.toHaveClass('px-3')
    expect(screen.getByText('Due (27)')).toHaveClass('truncate')
  })

  it('passes the option values through with their own type', () => {
    type Discount = 'percent' | 'amount'
    const changes: Discount[] = []
    const record = (value: Discount) => changes.push(value)
    render(
      <SegmentedControl<Discount>
        options={[
          { label: '%', value: 'percent' },
          { label: '₹', value: 'amount' },
        ]}
        value="percent"
        onChange={record}
      />,
    )
    fireEvent.click(screen.getByText('₹'))
    expect(changes).toEqual(['amount'])
  })

  it('moves focus with the choice, so the next arrow key goes on from there', () => {
    function Controlled() {
      const [value, setValue] = React.useState('a')
      return (
        <SegmentedControl
          options={[
            { label: 'A', value: 'a' },
            { label: 'B', value: 'b' },
            { label: 'C', value: 'c' },
          ]}
          value={value}
          onChange={setValue}
        />
      )
    }
    render(<Controlled />)
    const a = screen.getByRole('radio', { name: 'A' })
    a.focus()
    fireEvent.keyDown(a, { key: 'ArrowRight' })
    expect(screen.getByRole('radio', { name: 'B' })).toHaveFocus()
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowRight' })
    expect(screen.getByRole('radio', { name: 'C' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'C' })).toHaveAttribute('aria-checked', 'true')
  })
})
