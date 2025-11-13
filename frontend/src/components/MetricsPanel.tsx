import React from 'react'
import type { Quote } from '../types'

interface Props {
  quote: Quote | null
}

export default function MetricsPanel({ quote }: Props) {
  if (!quote) return (
    <div className="grid grid-cols-3 gap-4">
      <div className="p-3 rounded bg-gray-100 dark:bg-gray-800">--</div>
      <div className="p-3 rounded bg-gray-100 dark:bg-gray-800">--</div>
      <div className="p-3 rounded bg-gray-100 dark:bg-gray-800">--</div>
    </div>
  )

  const changeColor = quote.change_percent >= 0 ? 'text-green-600' : 'text-red-600'

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="p-3 rounded bg-gray-100 dark:bg-gray-800">
        <div className="text-xs text-gray-500">Price</div>
        <div className="text-xl font-semibold">${quote.price.toFixed(2)}</div>
      </div>
      <div className="p-3 rounded bg-gray-100 dark:bg-gray-800">
        <div className="text-xs text-gray-500">Change</div>
        <div className={`text-xl font-semibold ${changeColor}`}>{quote.change_percent.toFixed(2)}%</div>
      </div>
      <div className="p-3 rounded bg-gray-100 dark:bg-gray-800">
        <div className="text-xs text-gray-500">Volume</div>
        <div className="text-xl font-semibold">{quote.volume.toLocaleString()}</div>
      </div>
    </div>
  )
}
