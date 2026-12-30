/**
 * Every piece of text the components write themselves: button names, screen reader labels,
 * empty and loading states. English by default; pass translations to `LabelsProvider`.
 * Text that needs a value is a function, so a translation can put the value where its
 * grammar wants it.
 */
export interface Labels {
  back: string
  next: string
  previous: string
  previousShort: string
  cancel: string
  close: string
  closeDrawer: string
  closeToast: string
  closePicker: string
  dismissAlert: string
  dismissBanner: string
  remove: string
  moreActions: string
  floatingAction: string
  copyToClipboard: string
  loading: string
  notSet: string

  search: string
  clearSearch: string
  clearInputText: string
  clearText: string
  clearSelection: string
  showPassword: string
  hidePassword: string
  decreaseQuantity: string
  increaseQuantity: string
  minimumValue: string
  maximumValue: string

  selectAll: string
  deselectAll: string
  selectRow: string
  selectAllRows: string
  selectItem: (key: string) => string
  sortBy: (column: string) => string
  /** The button that opens a select's list; `field` is its label or name, or empty. */
  showOptions: (field: string) => string
  create: string
  noOptions: string
  noResultsFor: (query: string) => string
  typeToSearch: string

  filters: string
  filtersInEffect: string
  clearFilters: string
  done: string
  /** A filtered list's count, e.g. "12 invoices". `noun` is singular. */
  resultCount: (count: number, noun: string) => string
  removeFilter: (filter: string) => string
  actionsForSelected: (count: number) => string

  noData: string
  noDataFound: string
  noItemsFound: string
  loadingItems: string
  searchItems: string
  filterItems: string
  sortItemsBy: string
  sort: string
  defaultOrder: string
  lowToHigh: (column: string) => string
  highToLow: (column: string) => string
  oldestFirst: (column: string) => string
  newestFirst: (column: string) => string
  aToZ: (column: string) => string
  zToA: (column: string) => string

  /** A list's count while more can load, e.g. "20 of 45 invoices". `noun` is singular. */
  listCount: (shown: number, total: number, noun: string) => string
  endOfList: string
  showMore: string
  showNMore: (count: number) => string
  pageOf: (page: number, pages: number) => string
  /** "Showing 1 to 10 of 45 results", as its parts; the numbers are set in bold. */
  paginationSummary: { showing: string; to: string; of: string; results: string }

  breadcrumb: string
  expandBreadcrumbs: (count: number) => string
  showHiddenLevels: (count: number) => string
  bottomNavigation: string

  chooseOption: string
  selectOption: string
  applySelection: string
  searchOptions: string
  typeToSearchOptions: string
  quickPicks: string
  summaryDetails: string

  pullToRefresh: string
  releaseToRefresh: string
  refreshing: string
  contentRefreshed: string
}

export const DEFAULT_LABELS: Labels = {
  back: 'Back',
  next: 'Next',
  previous: 'Previous',
  previousShort: 'Prev',
  cancel: 'Cancel',
  close: 'Close',
  closeDrawer: 'Close drawer',
  closeToast: 'Close toast',
  closePicker: 'Close picker',
  dismissAlert: 'Dismiss alert',
  dismissBanner: 'Dismiss banner',
  remove: 'Remove',
  moreActions: 'More actions',
  floatingAction: 'Floating action',
  copyToClipboard: 'Copy to clipboard',
  loading: 'Loading…',
  notSet: 'Not set',

  search: 'Search',
  clearSearch: 'Clear search',
  clearInputText: 'Clear input text',
  clearText: 'Clear text',
  clearSelection: 'Clear selection',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  decreaseQuantity: 'Decrease quantity',
  increaseQuantity: 'Increase quantity',
  minimumValue: 'Minimum value',
  maximumValue: 'Maximum value',

  selectAll: 'Select All',
  deselectAll: 'Deselect All',
  selectRow: 'Select row',
  selectAllRows: 'Select all rows',
  selectItem: (key) => `Select item ${key}`,
  sortBy: (column) => `Sort by ${column}`,
  showOptions: (field) => `Show ${field ? `${field} ` : ''}options`,
  create: 'Create',
  noOptions: 'No options available',
  noResultsFor: (query) => `No results found for "${query}"`,
  typeToSearch: 'Type to search...',

  filters: 'Filters',
  filtersInEffect: 'Filters in effect',
  clearFilters: 'Clear filters',
  done: 'Done',
  resultCount: (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`,
  removeFilter: (filter) => `Remove filter: ${filter}`,
  actionsForSelected: (count) => `Actions for ${count} selected`,

  noData: 'No data available',
  noDataFound: 'No data found',
  noItemsFound: 'No items found',
  loadingItems: 'Loading items...',
  searchItems: 'Search items...',
  filterItems: 'Filter Items',
  sortItemsBy: 'Sort Items By',
  sort: 'Sort',
  defaultOrder: 'Default Order',
  lowToHigh: (column) => `${column} (Low to High)`,
  highToLow: (column) => `${column} (High to Low)`,
  oldestFirst: (column) => `${column} (Oldest First)`,
  newestFirst: (column) => `${column} (Newest First)`,
  aToZ: (column) => `${column} (A to Z)`,
  zToA: (column) => `${column} (Z to A)`,

  listCount: (shown, total, noun) => `${shown} of ${total} ${noun}${total === 1 ? '' : 's'}`,
  endOfList: 'End of list',
  showMore: 'Show more',
  showNMore: (count) => `Show ${count} more`,
  pageOf: (page, pages) => `Page ${page} of ${pages}`,
  paginationSummary: { showing: 'Showing', to: 'to', of: 'of', results: 'results' },

  breadcrumb: 'Breadcrumb',
  expandBreadcrumbs: (count) => `Expand ${count} hidden breadcrumbs`,
  showHiddenLevels: (count) => `Show ${count} hidden levels`,
  bottomNavigation: 'Bottom Navigation',

  chooseOption: 'Choose an option...',
  selectOption: 'Select Option',
  applySelection: 'Apply Selection',
  searchOptions: 'Search options...',
  typeToSearchOptions: 'Type to search options...',
  quickPicks: 'Quick Picks',
  summaryDetails: 'Summary Details',

  pullToRefresh: 'Pull down to refresh',
  releaseToRefresh: 'Release to refresh',
  refreshing: 'Refreshing...',
  contentRefreshed: 'Content refreshed',
}
