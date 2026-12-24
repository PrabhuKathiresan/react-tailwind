import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { SwipeableTabs } from './SwipeableTabs'

describe('SwipeableTabs', () => {
  const items = [
    { id: 'tab1', label: 'Tab 1', content: <div data-testid="panel-1">Content 1</div> },
    { id: 'tab2', label: 'Tab 2', content: <div data-testid="panel-2">Content 2</div> },
    { id: 'tab3', label: 'Tab 3', content: <div data-testid="panel-3">Content 3</div> },
  ]

  test('renders header buttons and initial active tab panel', () => {
    render(<SwipeableTabs items={items} defaultActiveId="tab1" />)

    expect(screen.getByTestId('swipeable-tabs')).toBeInTheDocument()
    expect(screen.getByTestId('swipeable-tab-btn-tab1')).toBeInTheDocument()
    expect(screen.getByTestId('swipeable-tab-btn-tab2')).toBeInTheDocument()

    expect(screen.getByTestId('panel-1')).toBeInTheDocument()
  })

  test('switches tab when header button is clicked', () => {
    const onChangeMock = jest.fn()
    render(<SwipeableTabs items={items} defaultActiveId="tab1" onChange={onChangeMock} />)

    fireEvent.click(screen.getByTestId('swipeable-tab-btn-tab2'))
    expect(onChangeMock).toHaveBeenCalledWith('tab2')
  })

  test('swipes left to navigate to next tab', () => {
    const onChangeMock = jest.fn()
    render(
      <SwipeableTabs items={items} defaultActiveId="tab1" onChange={onChangeMock} threshold={30} />,
    )

    const viewport = screen.getByTestId('swipeable-tabs-viewport')

    fireEvent.touchStart(viewport, { touches: [{ clientX: 200, clientY: 100 }] })
    fireEvent.touchMove(viewport, { touches: [{ clientX: 120, clientY: 100 }] }) // DeltaX: -80px (Swiped Left)
    fireEvent.touchEnd(viewport)

    expect(onChangeMock).toHaveBeenCalledWith('tab2')
  })

  test('swipes right to navigate to previous tab', () => {
    const onChangeMock = jest.fn()
    render(
      <SwipeableTabs items={items} defaultActiveId="tab2" onChange={onChangeMock} threshold={30} />,
    )

    const viewport = screen.getByTestId('swipeable-tabs-viewport')

    fireEvent.touchStart(viewport, { touches: [{ clientX: 100, clientY: 100 }] })
    fireEvent.touchMove(viewport, { touches: [{ clientX: 180, clientY: 100 }] }) // DeltaX: +80px (Swiped Right)
    fireEvent.touchEnd(viewport)

    expect(onChangeMock).toHaveBeenCalledWith('tab1')
  })

  test('mounts a panel the first time it opens, and keeps it', () => {
    render(<SwipeableTabs items={items} defaultActiveId="tab1" />)

    expect(screen.queryByTestId('panel-2')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Tab 2' }))
    expect(screen.getByTestId('panel-2')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Tab 1' }))
    expect(screen.getByTestId('panel-2')).toBeInTheDocument()
  })

  test('names its tabs and panels, and keeps closed panels out of reach', () => {
    render(<SwipeableTabs items={items} defaultActiveId="tab1" />)

    const tab = screen.getByRole('tab', { name: 'Tab 1' })
    expect(tab).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'false')
    const panel = screen.getByRole('tabpanel', { name: 'Tab 1' })
    expect(tab).toHaveAttribute('aria-controls', panel.id)
    expect(panel).not.toHaveAttribute('inert')
    expect(screen.getByTestId('swipeable-tab-panel-tab2')).toHaveAttribute('inert')
    expect(screen.getByTestId('swipeable-tab-panel-tab2')).toHaveClass('h-0')
  })

  test('spreads the tabs across the header when stretched', () => {
    render(<SwipeableTabs items={items} stretch />)

    expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveClass('flex-1', 'px-2')
    // No gaps between stretched tabs, so more fit a narrow screen.
    expect(screen.getByRole('tablist')).toHaveClass('gap-0')
  })
})
