import { useQueue } from '../../context/QueueContext'
import { QueueAPI } from '../../services/api'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  WAITING:   'text-yellow-400',
  CALLED:    'text-cyan-400',
  SERVING:   'text-green-400',
  COMPLETED: 'text-gray-400',
  CANCELLED: 'text-red-400',
  NO_SHOW:   'text-red-400',
}

export default function TokenStatus({ onBack }) {
  const { myEntry, queue, clearSession } = useQueue()
  if (!myEntry) return null

  const done = ['COMPLETED','CANCELLED','NO_SHOW'].includes(myEntry.status)
  const pct  = myEntry.position > 0 ? Math.max(5, 100 - (myEntry.position - 1) * 15) : 100
  const conic = `conic-gradient(#e8ff47 ${pct}%, rgba(232,255,71,0.08) 0%)`

  async function handleCancel() {
    if (!confirm('Cancel your ticket? You will lose your position.')) return
    try {
      await QueueAPI.cancel(myEntry.id)
      toast.success('Ticket cancelled.')
      clearSession()
    } catch { toast.error('Could not cancel.') }
  }

  return (
    <section className="py-16 relative z-10">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-7">

        {/* Token card */}
        <div className="card flex flex-col items-center gap-7 text-center">
          {/* Token badge */}
          <div>
            <p className="text-xs uppercase tracking-[3px] text-gray-500 mb-2">Your Queue Token</p>
            <div className="font-syne font-extrabold text-4xl tracking-[4px] text-accent
                            bg-accent/10 px-6 py-3 rounded-xl">
              {myEntry.token}
            </div>
          </div>

          {/* Position ring */}
          <div className="relative w-40 h-40">
            <div
              className="w-40 h-40 rounded-full flex items-center justify-center transition-all duration-700"
              style={{ background: conic }}
            >
              <div className="absolute inset-3 bg-surface rounded-full" />
              <div className="relative z-10 text-center">
                <div className="font-syne font-extrabold text-5xl text-accent leading-none">
                  {done ? '✓' : myEntry.position || '—'}
                </div>
                <div className="text-xs uppercase tracking-widest text-gray-500 mt-1">position</div>
              </div>
            </div>
            <div className="absolute inset-[-8px] rounded-full border-2 border-accent/30
                            animate-pulse-ring" />
          </div>

          {/* Details */}
          <div className="w-full space-y-3">
            {[
              ['Status',     <span className={`status-badge status-${myEntry.status}`}>{myEntry.status}</span>],
              ['Est. Wait',  myEntry.estimatedWaitMinutes > 0 ? `~${myEntry.estimatedWaitMinutes} min` : 'Almost your turn!'],
              ['Service',    myEntry.serviceType],
              ['Name',       myEntry.name],
              ...(myEntry.reEntryPlacement ? [['Re-Entry', <span className="text-accent2 text-xs">✓ Algorithm Placed</span>]] : []),
            ].map(([k, v], i) => (
              <div key={i} className="flex justify-between items-center px-4 py-3
                                      bg-white/3 border border-white/7 rounded-xl">
                <span className="text-xs uppercase tracking-widest text-gray-500">{k}</span>
                <span className="text-sm font-medium">{v}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 w-full flex-wrap">
            <button onClick={handleCancel} className="btn-danger flex-1">Cancel Ticket</button>
          </div>
          <button onClick={onBack} className="text-gray-500 text-sm hover:text-white transition-colors bg-transparent border-none cursor-pointer">
            ← Track a different token
          </button>
        </div>

        {/* Queue list */}
        <div className="card">
          <h3 className="font-syne font-bold text-lg mb-5">Current Queue</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {queue.length === 0
              ? <p className="text-gray-500 text-sm text-center py-8">Queue is empty</p>
              : queue.map(e => (
                <QueueRow key={e.id} entry={e} isMe={e.token === myEntry.token} />
              ))
            }
          </div>
        </div>
      </div>
    </section>
  )
}

function QueueRow({ entry, isMe }) {
  const isCalled = entry.status === 'CALLED'
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all
      ${isMe
        ? 'border-accent bg-accent/8'
        : isCalled
          ? 'border-cyan-400/30 bg-cyan-400/5'
          : 'border-white/7 bg-white/3'
      } animate-slide-in`}>
      <div className={`min-w-8 h-8 rounded-lg flex items-center justify-center
                       font-syne font-bold text-sm flex-shrink-0
        ${isMe ? 'bg-accent text-base' : isCalled ? 'bg-cyan-400/20 text-cyan-400' : 'bg-white/10'}`}>
        {entry.position}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm truncate">
          {isMe ? '⭐ You' : maskName(entry.name)}
        </div>
        <div className="text-xs text-gray-500">
          {entry.serviceType} · {isCalled ? '📣 Called' : 'Waiting'}
          {entry.reEntryPlacement ? ' · 🔄' : ''}
        </div>
      </div>
      {entry.priority !== 'NORMAL' && (
        <span className={`status-badge priority-${entry.priority} flex-shrink-0`}>
          {entry.priority}
        </span>
      )}
    </div>
  )
}

function maskName(name) {
  if (!name) return '—'
  return name.split(' ').map((p, i) => i === 0 ? p : p[0] + '***').join(' ')
}
