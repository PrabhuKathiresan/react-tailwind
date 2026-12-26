import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { Drawer } from './Drawer'

// The real Headless UI (Drawer.test.tsx mocks it): a drawer that mounts already open still
// plays its enter transition, starting closed, rather than appearing at once.
describe('Drawer enter transition', () => {
  it('slides in when it mounts open', async () => {
    render(
      <Drawer isOpen title="Edit">
        <p>Body</p>
      </Drawer>,
    )
    const panel = screen.getByText('Body').closest('[data-headlessui-state]') as HTMLElement
    // In the DOM at once (nothing waits a frame), starting from its closed look.
    expect(panel).toHaveAttribute('data-enter')
    expect(panel).toHaveAttribute('data-closed')
    await waitFor(() => expect(panel).not.toHaveAttribute('data-closed'))
  })
})
