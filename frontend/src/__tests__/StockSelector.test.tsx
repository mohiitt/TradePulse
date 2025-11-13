import { render, screen, fireEvent } from '@testing-library/react'
import StockSelector from '../../src/components/StockSelector'

test('renders symbols and changes selection', () => {
  const symbols = ['AAPL','MSFT']
  const onChange = jest.fn()
  render(<StockSelector symbols={symbols} value={symbols[0]} onChange={onChange} />)
  const select = screen.getByLabelText(/symbol/i) as HTMLSelectElement
  expect(select.value).toBe('AAPL')
  fireEvent.change(select, { target: { value: 'MSFT' } })
  expect(onChange).toHaveBeenCalledWith('MSFT')
})
