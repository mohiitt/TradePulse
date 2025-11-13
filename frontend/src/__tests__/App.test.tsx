import { render, screen, waitFor } from '@testing-library/react'
import App from '../../src/App'

jest.mock('../../src/api/client', () => ({
  fetchQuote: async () => ({ symbol: 'AAPL', price: 100, change_percent: 0, volume: 1, timestamp: new Date().toISOString() }),
  connectStockWs: () => {
    const listeners: Record<string, any> = {}
    return {
      close: () => {},
      set onmessage(fn: any) { listeners.onmessage = fn },
      get onmessage() { return listeners.onmessage },
      set onerror(_fn: any) {},
    } as unknown as WebSocket
  }
}))

test('renders header', async () => {
  // Seed token to bypass AuthForm gate
  window.localStorage.setItem('tp_token', 'test')
  render(<App />)
  await waitFor(() => expect(screen.getByText('TradePulse')).toBeInTheDocument())
})
