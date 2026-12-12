/** @jest-environment node */
import { renderToString } from 'react-dom/server'
import { ListView } from './ListView'

test('renders on a server, where there is no window', () => {
  const html = renderToString(
    <ListView
      items={['INV-0057']}
      isLoading={false}
      emptyTitle="No invoices"
      renderItem={(id) => <p key={id}>{id}</p>}
    />,
  )

  expect(html).toContain('INV-0057')
})
