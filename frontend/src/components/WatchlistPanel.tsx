import React from 'react'
import { getWatchlist, addWatch, deleteWatch } from '../api/client'

interface Props {
  onSelect: (symbol: string) => void
}

export default function WatchlistPanel({ onSelect }: Props) {
  const [items, setItems] = React.useState<Array<{id:number;symbol:string;created_at:string}>>([])
  const [symbol, setSymbol] = React.useState('')
  const [error, setError] = React.useState<string | null>(null)

  async function refresh() {
    try { setItems(await getWatchlist()) } catch (e: any) { setError(e.message) }
  }
  React.useEffect(() => { refresh() }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!symbol) return
    await addWatch(symbol)
    setSymbol('')
    await refresh()
  }

  async function handleDelete(id: number) {
    await deleteWatch(id)
    await refresh()
  }

  return (
    <div className="space-y-2">
      <form onSubmit={handleAdd} className="flex gap-2">
        <input value={symbol} onChange={e=>setSymbol(e.target.value)} placeholder="Add symbol" className="border rounded px-2 py-1 bg-white dark:bg-gray-900" />
        <button className="bg-blue-600 text-white rounded px-3">Add</button>
      </form>
      {error && <div className="text-sm text-red-600">{error}</div>}
      <ul className="divide-y divide-gray-200 dark:divide-gray-700">
        {items.map(i => (
          <li key={i.id} className="flex items-center justify-between py-2">
            <button className="underline" onClick={()=>onSelect(i.symbol)}>{i.symbol}</button>
            <button className="text-sm text-red-600" onClick={()=>handleDelete(i.id)}>remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
