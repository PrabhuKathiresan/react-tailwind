import { useRef } from 'react'
import { useScrollRestoration } from '../../hooks/use-scroll-restoration'
import { buildClassName } from '../../utils/build-classname'
import { BodyText } from '../BodyText'
import { Button } from '../Button'
import { EmptyState } from '../EmptyState'
import { ListRow } from '../ListRow'
import { Skeleton } from '../Skeleton'
import type { ListViewLoadMore, ListViewProps } from './ListView.types'
import { useLabels } from '../LabelsProvider'

const SURFACE_CLASS =
  'divide-y divide-slate-200 border-y border-slate-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900'

// Widths of the title and the line under it, uneven so the rows read as text to come.
const SKELETON_ROWS = [
  ['w-36', 'w-24'],
  ['w-28', 'w-32'],
  ['w-40', 'w-20'],
  ['w-32', 'w-28'],
  ['w-24', 'w-24'],
]

/**
 * A phone list: loading, empty, or rows as one flat, divided surface running
 * edge to edge, with "Load more" at the end. Pair with ListRow. Wider screens
 * usually show a DataTable instead.
 */
export const ListView = <T,>({
  items,
  isLoading,
  emptyTitle,
  emptyDescription,
  renderItem,
  loadMore,
  bleed = true,
}: ListViewProps<T>) => {
  // A growing list is only worth coming back to where you left it.
  const listRef = useRef<HTMLDivElement>(null)
  useScrollRestoration(listRef, !isLoading && items.length > 0, Boolean(loadMore))

  return (
    <div ref={listRef} className="space-y-2">
      {isLoading ? (
        <LoadingRows bleed={bleed} />
      ) : items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className={buildClassName(SURFACE_CLASS, bleed && '-mx-4')}>
          {items.map(renderItem)}
        </div>
      )}
      {loadMore && !isLoading && items.length > 0 && <LoadMoreFooter {...loadMore} />}
    </div>
  )
}

// Inline in a ListRow's own lines, so a loading row is as tall as a loaded one.
const Bar = ({ className }: { className: string }) => (
  <Skeleton as="span" className={buildClassName('my-0 inline-block h-3 align-middle', className)} />
)

const LoadingRows = ({ bleed }: { bleed: boolean }) => {
  const labels = useLabels()
  return (
    <div role="status">
      <span className="sr-only">{labels.loading}</span>
      <div aria-hidden="true" className={buildClassName(SURFACE_CLASS, bleed && '-mx-4')}>
        {SKELETON_ROWS.map(([title, meta], index) => (
          <ListRow
            key={index}
            title={<Bar className={title} />}
            meta={<Bar className={meta} />}
            trailing={<Bar className="w-16" />}
          />
        ))}
      </div>
    </div>
  )
}

const LoadMoreFooter = ({
  shown,
  total,
  pageSize,
  hasMore,
  isLoadingMore,
  onLoadMore,
  noun,
}: ListViewLoadMore) => {
  const labels = useLabels()
  const next = Math.min(pageSize, Math.max(total - shown, 0))

  return (
    <div className="flex flex-col items-center gap-3 pt-4">
      {/* Announced, so screen reader users hear the new rows arrive. */}
      <BodyText small muted aria-live="polite">
        {hasMore ? labels.listCount(shown, total, noun) : labels.endOfList}
      </BodyText>
      {hasMore && (
        <Button
          theme="secondary"
          variant="outlined"
          fullWidth
          loading={isLoadingMore}
          loadingText={labels.loading}
          onClick={onLoadMore}
        >
          {next > 0 ? labels.showNMore(next) : labels.showMore}
        </Button>
      )}
    </div>
  )
}

ListView.displayName = 'ListView'
