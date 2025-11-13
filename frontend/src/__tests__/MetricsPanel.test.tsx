import { render, screen } from '@testing-library/react'
import MetricsPanel from '../../src/components/MetricsPanel'
import type { Quote } from '../../src/types'

test('renders metrics when quote provided', () => {
  const q: Quote = { symbol: 'AAPL', price: 123.45, change_percent: 1.23, volume: 1000, timestamp: new Date().toISOString() }
  render(<MetricsPanel quote={q} />)
  expect(screen.getByText('$123.45')).toBeInTheDocument()
  expect(screen.getByText(/1.23%/)).toBeInTheDocument()
  expect(screen.getByText('1,000')).toBeInTheDocument()
})
