import { useState, useEffect, useCallback } from 'react'
import { QueueProvider, useQueue } from '../context/QueueContext'
import useWebSocket    from '../hooks/useWebSocket'
import Header          from '../components/common/Header'
import QueueList       from '../components/admin/QueueList'
import CustomerDetail  from '../components/admin/CustomerDetail'
import WalkInForm      from '../components/admin/WalkInForm'
import { QueueAPI }    from '../services/api'
import toast from 'react-hot-toast'

function StaffInner() {
  const { handleQueueUpdate, handleStats, setWsConnected, setQueue, stats, setStats } = useQueue()
  const [selected, setSelected] = useState(null)
  const [filter,   setFilter]   = useState('all')
  const [time,     setTime]     = useState(new Date())

  // Clock
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t) }, [])

  // Initial load
  useEffect(() => {
    QueueAPI.getActive().then(({ data }) => setQueue(data)).catch(() => {})
    QueueAPI.getStats().then(({ data }) => setStats(data)).catch(() => {})
  }, [])

  const handleQueueUpd = useCallback(payload => {
    handleQueueUpdate(payload)
    if (selected && payload.queue) {
      const fresh = payload.queue.find(e => e.id === selected.id)
      if (fresh) setSelected(fresh)
    }
  }, [selected, handleQueueUpdate])

  useWebSocket({
    onQueueUpdate: handleQueueUpd,
    onStats: handleStats,
    onConnect: () => setWsConnected(true),
  })

  async function callNext() {
    try { const { data } = await QueueAPI.callNext(); toast.success(`📣 Called: ${data.name} (${data.token})`) }
    catch { toast.error('No customers waiting.') }
  }

  async function refresh() {
    const { data } = await QueueAPI.getActive(); setQueue(data)
  }

  return (
    <div className="min-h-screen bg-base flex flex-col">
      <div className="bg-grid" />
      <Header isAdmin />

      {/* Stats bar */}
      <div className="relative z-10 flex items-center bg-surface border-b border-white/7 px-8 flex-wrap">
        {[
          ['Waiting',   stats.waiting   ?? 0, ''],
          ['Serving',   stats.serving   ?? 0, 'text-green-400'],
          ['Called',    stats.called    ?? 0, 'text-cyan-400'],
          ['Completed', stats.completed ?? 0, ''],
          ['Avg Wait',  `${stats.avgWaitMinutes ?? '—'}m`, ''],
        ].map(([label, val, cls]) => (
          <div key={label} className="py-4 px-6 border-r border-white/7">
            <div className={`font-syne font-extrabold text-2xl leading-none ${cls || 'text-white'}`}>{val}</div>
            <div className="text-xs uppercase tracking-widest text-gray-500 mt-1">{label}</div>
          </div>
        ))}
        <div className="py-4 px-6 border-r border-white/7 font-syne font-bold text-gray-500 text-sm tabular-nums">
          {time.toLocaleTimeString()}
        </div>
        <div className="ml-auto py-3 px-6">
          <button onClick={callNext} className="btn-primary px-6 py-3 text-sm">
            Call Next →
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="relative z-10 flex-1 grid grid-cols-[1fr_360px_260px] overflow-hidden">

        {/* Queue list */}
        <div className="flex flex-col border-r border-white/7 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/7 bg-white/2 flex-shrink-0">
            <h2 className="font-syne font-bold text-base">Live Queue</h2>
            <div className="flex items-center gap-3">
              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="bg-white/5 border border-white/10 text-white text-xs rounded-lg px-3 py-1.5 outline-none cursor-pointer"
              >
                <option value="all">All Active</option>
                <option value="WAITING">Waiting</option>
                <option value="CALLED">Called</option>
                <option value="SERVING">Serving</option>
              </select>
              <button onClick={refresh}
                className="bg-white/6 border border-white/10 rounded-lg w-8 h-8
                           text-white hover:bg-white/10 transition-all cursor-pointer text-sm">
                ↺
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <QueueList filter={filter} onSelect={setSelected} selectedId={selected?.id} />
          </div>
        </div>

        {/* Customer detail */}
        <div className="flex flex-col border-r border-white/7 overflow-hidden bg-surface/50">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/7 bg-white/2 flex-shrink-0">
            <h2 className="font-syne font-bold text-base">Customer Detail</h2>
            {selected && (
              <button onClick={() => setSelected(null)}
                className="bg-white/6 border border-white/10 rounded-lg w-8 h-8
                           text-white hover:bg-white/10 transition-all cursor-pointer text-sm">
                ✕
              </button>
            )}
          </div>
          <CustomerDetail
            entry={selected}
            onClose={() => setSelected(null)}
            onRefresh={refresh}
          />
        </div>

        {/* Walk-in */}
        <div className="flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-white/7 bg-white/2 flex-shrink-0">
            <h2 className="font-syne font-bold text-base">Add Walk-in</h2>
          </div>
          <WalkInForm />
        </div>
      </div>
    </div>
  )
}

export default function StaffPanel() {
  return <QueueProvider><StaffInner /></QueueProvider>
}
