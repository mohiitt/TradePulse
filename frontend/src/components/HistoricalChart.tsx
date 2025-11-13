import React from 'react'
import { fetchHistory } from '../api/client'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface Props {
  symbol: string
}

export default function HistoricalChart({ symbol }: Props) {
  const [data, setData] = React.useState<Array<{date:string; close:number}>>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancel = false
    async function load() {
      setLoading(true); setError(null)
      try {
        const res = await fetchHistory(symbol)
        if (!cancel) setData(res.points)
      } catch (e: any) {
        if (!cancel) setError(e.message)
      } finally {
        if (!cancel) setLoading(false)
      }
    }
    load()
    return () => { cancel = true }
  }, [symbol])

  if (loading) return <div className="p-4">Loading history…</div>
  if (error) return <div className="p-4 text-red-600">{error}</div>

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" minTickGap={32} />
          <YAxis domain={[(dataMin: number) => Math.min(dataMin * 0.98, dataMin - 2), (dataMax: number) => Math.max(dataMax * 1.02, dataMax + 2)]} />
          <Tooltip formatter={(value: number) => `$${(value as number).toFixed(2)}`} />
          <Line type="monotone" dataKey="close" stroke="#10b981" dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
