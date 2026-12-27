import React from 'react'
import { act, render, screen, fireEvent } from '@testing-library/react'
import { Drawer } from './Drawer'
import { mockViewport } from '../../test-utils/mock-viewport'

// Minimal mock for Headless UI transitions
jest.mock('@headlessui/react', () => ({
  Transition: ({ show, children }: any) => (show ? children : null),
  Dialog: ({ open = true, onClose, children }: any) =>
    open ? (
      <div data-testid="dialog" onClick={() => onClose()}>
        {children}
      </div>
    ) : null,
  DialogBackdrop: ({ children, transition, ...rest }: any) => (
    <div data-testid="backdrop" data-transition={transition ? 'true' : undefined} {...rest} />
  ),
  DialogPanel: ({ children, className }: any) => (
    <div data-testid="panel" className={className} onClick={(e) => e.stopPropagation()}>
      {children}
    </div>
  ),
  DialogTitle: ({ children, ...rest }: any) => (
    <h3 data-testid="dialog-title" {...rest}>
      {children}
    </h3>
  ),
}))

jest.mock('../Button', () => ({
  Button: ({ children, onClick, className, ...rest }: any) => (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onClick?.(e)
      }}
      className={className}
      aria-label={rest['aria-label']}
      type={rest.type}
      disabled={rest.disabled}
      data-testid={rest['aria-label'] === 'Back' ? 'back-btn' : 'close-btn'}
    >
      {children}
    </button>
  ),
}))

describe('Drawer Component', () => {
  const basicProps = {
    isOpen: true,
    title: 'Drawer Title',
    children: <div data-testid="drawer-content">Hello World</div>,
  }

  it('renders when open', () => {
    render(<Drawer {...basicProps} />)

    expect(screen.getByTestId('dialog')).toBeInTheDocument()
    expect(screen.getByTestId('panel')).toBeInTheDocument()
    expect(screen.getByTestId('drawer-content')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(<Drawer {...basicProps} isOpen={false} />)

    expect(screen.queryByTestId('dialog')).toBeNull()
  })

  it('renders title and optional description', () => {
    render(<Drawer {...basicProps} description="Subtitle here" />)

    expect(screen.getByText('Drawer Title')).toBeInTheDocument()
    expect(screen.getByText('Subtitle here')).toBeInTheDocument()
  })

  it('renders drag handle when align="bottom"', () => {
    render(<Drawer {...basicProps} align="bottom" />)

    expect(screen.getByTestId('drawer-drag-handle')).toBeInTheDocument()
  })

  it('renders footer content', () => {
    render(<Drawer {...basicProps} footer={<button data-testid="footer-btn">Submit</button>} />)

    expect(screen.getByTestId('footer-btn')).toBeInTheDocument()
  })

  it('applies alignment classes', () => {
    const alignments = {
      start: 'justify-start',
      end: 'justify-end',
      center: 'justify-center',
      top: 'items-start justify-center',
      bottom: 'items-end justify-center',
    }

    Object.entries(alignments).forEach(([align, expected]) => {
      render(<Drawer {...basicProps} align={align as any} />)

      const panels = screen.getAllByTestId('panel')
      const latestPanel = panels[panels.length - 1]
      const alignWrapper = latestPanel.parentElement!

      expect(alignWrapper.className).toContain(expected)
    })
  })

  it('applies size classes', () => {
    const sizes = {
      xs: 'max-w-xs',
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl',
      full: 'w-full',
    }

    Object.entries(sizes).forEach(([size, cls]) => {
      render(<Drawer {...basicProps} size={size as any} />)

      const panels = screen.getAllByTestId('panel')
      const latest = panels[panels.length - 1]

      expect(latest.className).toContain(cls)
    })
  })

  it('renders backdrop when enabled', () => {
    render(<Drawer {...basicProps} backdrop />)
    expect(screen.getByTestId('backdrop')).toBeInTheDocument()
  })

  it('fades the backdrop in and out with the panel', () => {
    render(<Drawer {...basicProps} backdrop />)
    const backdrop = screen.getByTestId('backdrop')
    expect(backdrop).toHaveAttribute('data-transition', 'true')
    expect(backdrop.className).toContain('data-[closed]:opacity-0')
  })

  it('calls onClose when clicking back button', () => {
    const onClose = jest.fn()

    render(<Drawer {...basicProps} onClose={onClose} showBackButton={true} />)

    fireEvent.click(screen.getByTestId('back-btn'))
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onClose when clicking close button', () => {
    const onClose = jest.fn()

    render(<Drawer {...basicProps} onClose={onClose} showCloseButton={true} />)

    fireEvent.click(screen.getByTestId('close-btn'))
    expect(onClose).toHaveBeenCalled()
  })

  it('prevents onClose when closeOnOutsideClick is false and outside click occurs', () => {
    const onClose = jest.fn()

    render(<Drawer {...basicProps} onClose={onClose} closeOnOutsideClick={false} />)

    fireEvent.click(screen.getByTestId('dialog'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose when closeOnOutsideClick is true and outside click occurs', () => {
    const onClose = jest.fn()

    render(<Drawer {...basicProps} onClose={onClose} closeOnOutsideClick={true} />)

    fireEvent.click(screen.getByTestId('dialog'))
    expect(onClose).toHaveBeenCalled()
  })

  describe('responsive align and size', () => {
    afterEach(() => mockViewport.restore())

    test.each([
      [360, true],
      [1024, false],
    ])('at %ipx a { base: bottom, md: end } drawer shows a drag handle: %s', (width, handle) => {
      mockViewport(width)
      render(
        <Drawer isOpen align={{ base: 'bottom', md: 'end' }} title="Filters">
          Body
        </Drawer>,
      )

      if (handle) expect(screen.getByTestId('drawer-drag-handle')).toBeInTheDocument()
      else expect(screen.queryByTestId('drawer-drag-handle')).not.toBeInTheDocument()
    })

    test('applies the size for the current breakpoint', () => {
      const viewport = mockViewport(360)
      const { rerender } = render(
        <Drawer isOpen size={{ base: 'full', md: 'md' }} title="Customer">
          Body
        </Drawer>,
      )
      expect(screen.getByTestId('panel')).toHaveClass('w-full')

      act(() => viewport.resize(900))
      rerender(
        <Drawer isOpen size={{ base: 'full', md: 'md' }} title="Customer">
          Body
        </Drawer>,
      )
      expect(screen.getByTestId('panel')).toHaveClass('max-w-md')
    })
  })

  describe('height on phones', () => {
    // A fake visual viewport whose height the test sets, firing resize like the browser.
    function fakeVisualViewport(height: number) {
      const listeners: Array<() => void> = []
      const vv = {
        height,
        offsetTop: 0,
        addEventListener: (_: string, fn: () => void) => listeners.push(fn),
        removeEventListener: () => {},
      }
      Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true })
      return {
        resize(next: number, offsetTop = 0) {
          vv.height = next
          vv.offsetTop = offsetTop
          act(() => {
            listeners.forEach((fn) => fn())
            jest.runOnlyPendingTimers()
          })
        },
      }
    }
    const container = () => screen.getByTestId('drawer-viewport')

    beforeEach(() => {
      jest.useFakeTimers()
      jest
        .spyOn(window, 'requestAnimationFrame')
        .mockImplementation((fn) => setTimeout(() => fn(0), 16) as unknown as number)
      Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
    })
    afterEach(() => {
      jest.useRealTimers()
      jest.restoreAllMocks()
    })

    it('stays pinned to the screen edges while the URL bar slides in and out', () => {
      const vv = fakeVisualViewport(800)
      render(
        <Drawer isOpen title="Edit">
          Fields
        </Drawer>,
      )
      expect(container()).toHaveClass('fixed', 'inset-0')
      expect(container().style.height).toBe('')

      vv.resize(744)
      vv.resize(790)

      expect(container().style.height).toBe('')
    })

    it('fits above the on-screen keyboard while it is open', () => {
      const vv = fakeVisualViewport(800)
      render(
        <Drawer isOpen title="Edit">
          Fields
        </Drawer>,
      )

      // The browser has scrolled the visible area 180px down to the field.
      vv.resize(420, 180)
      expect(container().style.top).toBe('180px')
      expect(container().style.height).toBe('420px')
      expect(container().style.bottom).toBe('auto')

      vv.resize(800)
      expect(container().style.height).toBe('')
    })
  })

  describe('full screen on phones', () => {
    const renderForm = (onClose = jest.fn()) =>
      render(
        <Drawer
          isOpen
          onClose={onClose}
          phoneLayout="fullscreen"
          title="New item"
          description="Details appear on your catalogue."
          headerAction={<button type="submit">Save</button>}
          footer={<button type="button">Footer save</button>}
        >
          Fields
        </Drawer>,
      )

    afterEach(() => window.history.replaceState(null, ''))

    it('scrolls a focused field below its sticky bar, label included, not under it', () => {
      render(
        <Drawer isOpen phoneLayout="fullscreen" title="New customer">
          <input aria-label="Name" />
        </Drawer>,
      )
      expect(screen.getByTestId('panel')).toHaveClass(
        'scroll-pt-[calc(3.5rem+1px+env(safe-area-inset-top,0px)+2.25rem)]',
      )
    })

    it('puts close, title and the main action in one bar, with no footer', () => {
      renderForm()

      expect(screen.getByTestId('panel')).toHaveClass('h-full')
      expect(screen.getByTestId('panel')).not.toHaveClass('max-w-md')
      expect(screen.getByLabelText('Close')).toBeInTheDocument()
      expect(screen.getByText('New item')).toBeInTheDocument()
      expect(screen.getByText('Save')).toBeInTheDocument()
      expect(screen.queryByText('Footer save')).not.toBeInTheDocument()
      // The description scrolls with the fields, above them.
      expect(screen.getByText('Details appear on your catalogue.').nextSibling).toHaveTextContent(
        'Fields',
      )
    })

    it('closes on the back button, without leaving the page', () => {
      const onClose = jest.fn()
      renderForm(onClose)
      expect(window.history.state?.drawer).toBeTruthy()

      act(() => {
        window.history.replaceState(null, '')
        window.dispatchEvent(new PopStateEvent('popstate'))
      })

      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('takes its entry back when back steps within it instead of closing', () => {
      jest.useFakeTimers()
      const onClose = jest.fn() // stays open, e.g. stepping back a page in the drawer
      renderForm(onClose)

      act(() => {
        window.history.replaceState(null, '')
        window.dispatchEvent(new PopStateEvent('popstate'))
        jest.runOnlyPendingTimers()
      })

      expect(onClose).toHaveBeenCalledTimes(1)
      expect(window.history.state?.drawer).toBeTruthy()
      jest.useRealTimers()
    })

    it('removes its history entry when closed another way', () => {
      const back = jest.spyOn(window.history, 'back').mockImplementation(() => {})
      const { rerender } = renderForm()

      rerender(
        <Drawer isOpen={false} phoneLayout="fullscreen" title="New item">
          Fields
        </Drawer>,
      )

      expect(back).toHaveBeenCalledTimes(1)
      back.mockRestore()
      act(() => {
        window.history.replaceState(null, '')
        window.dispatchEvent(new PopStateEvent('popstate'))
      })
    })

    it('waits for a closing drawer to finish, so one opening right after stays open', () => {
      const back = jest.spyOn(window.history, 'back').mockImplementation(() => {})
      const onCloseNext = jest.fn()
      const { rerender } = render(
        <>
          <Drawer isOpen phoneLayout="fullscreen" title="Picker">
            Search
          </Drawer>
          <Drawer isOpen={false} onClose={onCloseNext} phoneLayout="fullscreen" title="Form">
            Fields
          </Drawer>
        </>,
      )

      // The picker closes and the form opens together; the picker's back lands afterwards.
      rerender(
        <>
          <Drawer isOpen={false} phoneLayout="fullscreen" title="Picker">
            Search
          </Drawer>
          <Drawer isOpen onClose={onCloseNext} phoneLayout="fullscreen" title="Form">
            Fields
          </Drawer>
        </>,
      )
      expect(back).toHaveBeenCalledTimes(1)
      act(() => {
        window.history.replaceState(null, '')
        window.dispatchEvent(new PopStateEvent('popstate'))
      })

      expect(onCloseNext).not.toHaveBeenCalled()
      expect(window.history.state?.drawer).toBeTruthy()
      back.mockRestore()
    })

    it('keeps the usual drawer, footer and all, on larger screens', () => {
      mockViewport(1024)
      renderForm()

      expect(screen.getByTestId('panel')).toHaveClass('max-w-md')
      expect(screen.queryByLabelText('Close')).not.toBeInTheDocument()
      expect(screen.getByText('Footer save')).toBeInTheDocument()
      expect(window.history.state?.drawer).toBeUndefined()
      mockViewport.restore()
    })
  })

  it('keeps a bottom sheet within its container, so the keyboard cannot push it off screen', () => {
    render(
      <Drawer isOpen align="bottom" title="Custom item">
        Fields
      </Drawer>,
    )
    expect(screen.getByTestId('panel')).toHaveClass('max-h-[min(88dvh,100%)]')
  })

  it('keeps a centred panel within the screen, so a long one scrolls inside instead of past both edges', () => {
    render(
      <Drawer isOpen align="center" title="Long form">
        Fields
      </Drawer>,
    )
    expect(screen.getByTestId('panel')).toHaveClass('max-h-[min(calc(100dvh-2rem),100%)]')
  })

  it('keeps side and top panels clear of the status bar and home indicator', () => {
    const top = 'border-t-[length:env(safe-area-inset-top,0px)]'
    const bottom = 'border-b-[length:env(safe-area-inset-bottom,0px)]'
    const panelFor = (align: 'start' | 'end' | 'top' | 'bottom' | 'center') => {
      const { unmount } = render(
        <Drawer isOpen align={align} title="Bulk upload">
          Fields
        </Drawer>,
      )
      const className = screen.getByTestId('panel').className
      unmount()
      return className
    }

    for (const align of ['start', 'end'] as const) {
      expect(panelFor(align)).toContain(top)
      expect(panelFor(align)).toContain(bottom)
    }
    expect(panelFor('top')).toContain(top)
    // A bottom sheet pads for the home indicator itself, and a centred panel touches neither edge.
    expect(panelFor('bottom')).not.toContain(top)
    expect(panelFor('center')).not.toContain(top)
  })
})
