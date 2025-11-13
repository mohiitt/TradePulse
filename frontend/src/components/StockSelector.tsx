import React from 'react'

interface Props {
  symbols: string[]
  value: string
  onChange: (symbol: string) => void
}

export default function StockSelector({ symbols, value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="symbol" className="text-sm text-gray-500">Symbol</label>
      <select
        id="symbol"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border rounded px-2 py-1 bg-white text-black dark:bg-gray-800 dark:text-white"
      >
        {symbols.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </div>
  )
}
