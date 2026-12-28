import React, { useCallback, useEffect, useMemo, useRef } from 'react'
import { FixedSizeList as List } from 'react-window'
import { buildClassName } from '../../utils/build-classname'
import { TextContent } from '../TextContent'
import { Checkbox } from '../Checkbox'
import { VirtualizedRow } from './VirtualizedRow'
import {
  type DataTableColumn,
  type DataTableDensity,
  getSortIcon,
  useRowSelection,
} from '../DataTable'
import type { VirtualizedDataTableProps } from './VirtualizedDataTable.types'
import { useLabels } from '../LabelsProvider'

const SELECTION_COLUMN_WIDTH = '44px'

const DENSITY_CELL_CLASS: Record<DataTableDensity, string> = {
  compact: 'px-2 py-1.5',
  default: 'px-3 py-3',
  spacious: 'px-4 py-4',
}

// Every row is its own grid, so a flexible column needs a fixed minimum: a bare `1fr` grows to fit
// that row's text, and the rows and header stop lining up.
const columnWidth = (col: DataTableColumn): string => {
  const width = col.width || '1fr'
  if (typeof width === 'number') return `${width}px`
  return /^[\d.]+fr$/.test(width) ? `minmax(10rem, ${width})` : width
}

export function VirtualizedDataTable<T extends Record<string, any> = Record<string, any>>({
  items,
  columns,
  sorting = {},
  onSort,
  loading = false,
  emptyMessage: emptyMessageProp,
  containerClass = '',
  wrapperClass = '',
  onRowClick,
  rowClass,
  density = 'default',
  striped = false,
  rowHeight = 48,
  maxHeight = 400,
  overscanCount = 3,
  rowKey = 'id',
  selectable = false,
  selectedRowKeys,
  defaultSelectedRowKeys,
  onSelectionChange,
  isRowSelectable,
}: VirtualizedDataTableProps<T>) {
  const labels = useLabels()
  const emptyMessage = emptyMessageProp ?? labels.noData
  const scrollRef = useRef<any>(null)
  const outerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement | null>(null)

  const getKey = useCallback(
    (item: T, idx: number): string | number => {
      if (typeof rowKey === 'function') return rowKey(item)
      return (item as any)[rowKey] ?? idx
    },
    [rowKey],
  )

  const { isSelected, toggleRow, toggleAll, allSelected, someSelected } = useRowSelection({
    items,
    getKey,
    selectedRowKeys,
    defaultSelectedRowKeys,
    onSelectionChange,
    isRowSelectable,
  })

  const gridTemplate = useMemo(() => {
    const widths = columns.map((col) => columnWidth(col))
    return selectable ? [SELECTION_COLUMN_WIDTH, ...widths].join(' ') : widths.join(' ')
  }, [columns, selectable])

  const densityCellClass = DENSITY_CELL_CLASS[density]

  const skeletonRows = Math.max(1, Math.floor(maxHeight / rowHeight))

  const hasRows = !loading && items.length > 0

  useEffect(() => {
    const el = outerRef.current
    if (!el) return
    const handler = () => {
      if (headerRef.current) headerRef.current.scrollLeft = el.scrollLeft
    }
    el.addEventListener('scroll', handler)
    return () => el.removeEventListener('scroll', handler)
    // The list isn't there while loading or empty, so attach again once it is.
  }, [hasRows])

  const handleSort = useCallback(
    (column: DataTableColumn) => {
      if (column.sortable) onSort?.(column as DataTableColumn<T>)
    },
    [onSort],
  )

  const itemData = useMemo(
    () => ({
      items,
      columns,
      gridTemplate,
      onRowClick,
      rowClass,
      density,
      striped,
      selectable,
      getKey,
      isSelected,
      toggleRow,
      isRowSelectable,
    }),
    [
      items,
      columns,
      gridTemplate,
      onRowClick,
      rowClass,
      density,
      striped,
      selectable,
      getKey,
      isSelected,
      toggleRow,
      isRowSelectable,
    ],
  )

  /* -------------------------------------------------------
   * Header
   * ------------------------------------------------------- */
  const Header = (
    <div ref={headerRef} className="overflow-hidden w-full">
      <div
        className="grid bg-surface-muted border-b border-line"
        style={{ gridTemplateColumns: gridTemplate, minWidth: 'fit-content' }}
      >
        {selectable && (
          <div
            role="columnheader"
            className={buildClassName(
              'flex items-center border-r last:border-r-0 border-line',
              densityCellClass,
            )}
          >
            <Checkbox
              aria-label={labels.selectAllRows}
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = someSelected
              }}
              onChange={toggleAll}
            />
          </div>
        )}
        {columns.map((col) => (
          <div
            key={col.name}
            role="columnheader"
            className={buildClassName(
              'font-semibold text-sm whitespace-nowrap flex items-center',
              densityCellClass,
              'border-r last:border-r-0 border-line',
              col.sticky === 'left' &&
                'sticky left-0 z-20 bg-surface-muted shadow-[2px_0_4px_rgba(0,0,0,0.05)]',
              col.sticky === 'right' &&
                'sticky right-0 z-20 bg-surface-muted shadow-[-2px_0_4px_rgba(0,0,0,0.05)]',
              col.headerClass,
            )}
          >
            <TextContent
              role={col.sortable ? 'button' : undefined}
              className={buildClassName(
                col.sortable && 'inline-flex items-center gap-2 cursor-pointer select-none',
              )}
              onClick={() => handleSort(col)}
            >
              {col.label}
              {col.sortable ? getSortIcon(sorting[col.name]) : null}
            </TextContent>
          </div>
        ))}
      </div>
    </div>
  )

  const wrapperCls = buildClassName('rounded-lg border border-line overflow-hidden', wrapperClass)

  /* -------------------------------------------------------
   * Loading state
   * ------------------------------------------------------- */
  if (loading) {
    return (
      <div className={buildClassName('w-full rounded-lg relative', containerClass)}>
        <div className={wrapperCls}>
          {Header}
          <div style={{ height: maxHeight }} className="flex flex-col">
            {Array.from({ length: skeletonRows }).map((_, idx) => (
              <div
                key={idx}
                data-testid="skeleton-row"
                className="grid animate-pulse bg-surface border-b border-line-muted"
                style={{ gridTemplateColumns: gridTemplate, height: rowHeight }}
              >
                {selectable && <div className={densityCellClass} />}
                {columns.map((col) => (
                  <div key={col.name} className={densityCellClass}>
                    <div className="h-4 w-3/4 bg-gray-300 dark:bg-gray-700 rounded" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  /* -------------------------------------------------------
   * Empty state
   * ------------------------------------------------------- */
  if (items.length === 0) {
    return (
      <div className={buildClassName('w-full rounded-lg relative', containerClass)}>
        <div className={wrapperCls}>
          {Header}
          <div
            className="flex items-center justify-center text-gray-500 dark:text-gray-300"
            style={{ height: maxHeight }}
          >
            {emptyMessage}
          </div>
        </div>
      </div>
    )
  }

  /* -------------------------------------------------------
   * Virtualized body
   * ------------------------------------------------------- */
  return (
    <div className={buildClassName('w-full rounded-lg relative', containerClass)}>
      <div className={wrapperCls}>
        {Header}
        <List
          ref={scrollRef}
          outerRef={outerRef}
          height={maxHeight}
          width="100%"
          itemCount={items.length}
          itemSize={rowHeight}
          itemData={itemData}
          overscanCount={overscanCount}
        >
          {VirtualizedRow}
        </List>
      </div>
    </div>
  )
}
