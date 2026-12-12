import { useState, type ReactNode } from 'react'
import {
  BodyText,
  BottomNavigation,
  Button,
  DataTable,
  HeadingText,
  ListRow,
  MobileHeader,
  RadioSwitch,
  StatusPill,
  type DataTableColumn,
} from '@pk-design/react-tailwind'
import { ChartColumnIcon, ReceiptTextIcon, UsersIcon } from 'lucide-react'

interface Invoice {
  id: string
  customer: string
  due: string
  amount: number
  paid: boolean
}

const startingInvoices: Invoice[] = [
  { id: 'INV-0057', customer: 'Harbour Bakery', due: '19 Oct', amount: 1200, paid: false },
  { id: 'INV-0056', customer: 'Northside Cycles', due: '18 Oct', amount: 8450, paid: true },
  { id: 'INV-0055', customer: 'Fern & Field', due: '14 Oct', amount: 640, paid: false },
  { id: 'INV-0054', customer: 'Harbour Bakery', due: '11 Oct', amount: 2315, paid: true },
  { id: 'INV-0053', customer: 'Studio Lark', due: '9 Oct', amount: 3980, paid: false },
]

const money = (amount: number) => `$${amount.toLocaleString('en-US')}`
const total = (invoices: Invoice[]) => money(invoices.reduce((sum, i) => sum + i.amount, 0))

const Status = ({ paid }: { paid: boolean }) => (
  <StatusPill theme={paid ? 'success' : 'warning'}>{paid ? 'Paid' : 'Due'}</StatusPill>
)

/**
 * One small app on two screens. Both read the same invoices, so a change on one shows on the other.
 * The phone stands beside `intro` and the desktop window; `controls` sits above the phone.
 */
export function InvoicesDemo({ intro, controls }: { intro: ReactNode; controls: ReactNode }) {
  const [invoices, setInvoices] = useState(startingInvoices)
  const [filter, setFilter] = useState('All')
  const [tab, setTab] = useState('invoices')

  const due = invoices.filter((i) => !i.paid)
  const paid = invoices.filter((i) => i.paid)
  const customers = [...new Set(invoices.map((i) => i.customer))]

  const toggle = (id: string) =>
    setInvoices((all) => all.map((i) => (i.id === id ? { ...i, paid: !i.paid } : i)))
  const payAll = () => setInvoices((all) => all.map((i) => ({ ...i, paid: true })))
  const startAgain = () => setInvoices(startingInvoices)
  const nextStep = (i: Invoice) => `Mark ${i.id} as ${i.paid ? 'due' : 'paid'}`

  const columns: DataTableColumn<Invoice>[] = [
    { name: 'id', label: 'Invoice', sortable: true },
    { name: 'customer', label: 'Customer', sortable: true },
    { name: 'due', label: 'Due', hideBelow: 'xl' },
    { name: 'paid', label: 'Status', render: (i) => <Status paid={i.paid} /> },
    {
      name: 'amount',
      label: 'Amount',
      align: 'right',
      headerAlign: 'right',
      sortable: true,
      type: 'number',
      cellClass: 'tabular-nums',
      render: (i) => money(i.amount),
    },
    {
      name: 'action',
      label: <span className="sr-only">Action</span>,
      align: 'right',
      render: (i) => (
        <Button
          size="sm"
          variant="plain"
          theme={i.paid ? 'secondary' : 'primary'}
          aria-label={nextStep(i)}
          onClick={() => toggle(i.id)}
        >
          {i.paid ? 'Reopen' : 'Mark paid'}
        </Button>
      ),
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-x-14">
      <div className="min-w-0">{intro}</div>
      <div className="flex flex-col gap-6 lg:row-span-2">
        {controls}
        <div
          role="group"
          aria-label="Invoices on a phone screen"
          className="mx-auto flex min-h-[38rem] w-full max-w-80 flex-1 flex-col overflow-hidden rounded-[2rem] border-[6px] border-gray-900 bg-surface text-left shadow-xl dark:border-gray-700"
        >
          <MobileHeader
            sticky={false}
            titleAlign="left"
            title={{ invoices: 'Invoices', customers: 'Customers', summary: 'Summary' }[tab]}
            subtitle={due.length ? `${total(due)} to collect` : 'Everything is paid'}
          />
          <div className="flex-1 divide-y divide-line overflow-y-auto">
            {tab === 'invoices' &&
              invoices.map((i) => (
                <ListRow
                  key={i.id}
                  onOpen={() => toggle(i.id)}
                  openLabel={nextStep(i)}
                  title={i.customer}
                  meta={`${i.id} · ${i.due}`}
                  trailing={money(i.amount)}
                  trailingMeta={<Status paid={i.paid} />}
                />
              ))}
            {tab === 'customers' &&
              customers.map((name) => {
                const theirs = invoices.filter((i) => i.customer === name)
                return (
                  <ListRow
                    key={name}
                    title={name}
                    meta={`${theirs.length} invoice${theirs.length === 1 ? '' : 's'}`}
                    trailing={total(theirs)}
                  />
                )
              })}
            {tab === 'summary' && (
              <>
                <ListRow title="To collect" meta={`${due.length} due`} trailing={total(due)} />
                <ListRow title="Collected" meta={`${paid.length} paid`} trailing={total(paid)} />
              </>
            )}
          </div>
          {tab === 'invoices' && (
            <div className="border-t border-line p-3">
              {due.length ? (
                <Button fullWidth onClick={payAll}>
                  Mark all paid
                </Button>
              ) : (
                <Button fullWidth theme="secondary" onClick={startAgain}>
                  Start again
                </Button>
              )}
            </div>
          )}
          <BottomNavigation
            fixed={false}
            ariaLabel="Phone example"
            activeId={tab}
            onChange={setTab}
            items={[
              { id: 'invoices', label: 'Invoices', icon: <ReceiptTextIcon className="size-5" /> },
              { id: 'customers', label: 'Customers', icon: <UsersIcon className="size-5" /> },
              { id: 'summary', label: 'Summary', icon: <ChartColumnIcon className="size-5" /> },
            ]}
          />
        </div>
      </div>
      <div
        role="group"
        aria-label="Invoices on a desktop screen"
        className="hidden self-end overflow-hidden rounded-xl border border-line bg-surface text-left shadow-xl md:block"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <HeadingText level={2} size="xl" weight="semibold">
            Invoices
          </HeadingText>
          <RadioSwitch
            label="Show invoices"
            size="sm"
            items={['All', 'Due', 'Paid']}
            selected={filter}
            onChange={setFilter}
          />
        </div>
        {/* As tall as every row, so filtering doesn't move the page. */}
        <div className="min-h-80">
          <DataTable
            items={filter === 'All' ? invoices : filter === 'Due' ? due : paid}
            columns={columns}
            rowKey="id"
            rowClass="last:*:border-b-0"
            layout="auto"
            stickyHeader={false}
            containerClass="rounded-none"
            wrapperClass="rounded-none border-x-0 border-b-0"
            emptyMessage={`No ${filter.toLowerCase()} invoices`}
          />
        </div>
        <div className="flex min-h-18 flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
          <BodyText size="sm" muted>
            {due.length ? `${due.length} to collect, ${total(due)}` : 'Everything is paid'}
          </BodyText>
          {due.length ? (
            <Button size="sm" onClick={payAll}>
              Mark all paid
            </Button>
          ) : (
            <Button size="sm" theme="secondary" onClick={startAgain}>
              Start again
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
