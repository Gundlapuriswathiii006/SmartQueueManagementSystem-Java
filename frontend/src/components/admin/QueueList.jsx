import { useQueue } from '../../context/QueueContext'

export default function QueueList({ filter, onSelect, selectedId }) {
  const { queue } = useQueue()

  const entries = filter === 'all'
    ? queue
    : queue.filter(e => e.status === filter)

  if (!entries.length)
    return <p className="text-gray-500 text-sm text-center py-12">No customers in queue</p>

  return (
    <div className="space-y-2">
      {entries.map(e => (
        <div
          key={e.id}
          onClick={() => onSelect(e)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer
            transition-all hover:translate-x-1 animate-slide-in
            ${selectedId === e.id
              ? 'border-accent bg-accent/8'
              : e.status === 'CALLED'
                ? 'border-cyan-400/30 bg-cyan-400/5'
                : e.status === 'SERVING'
                  ? 'border-green-400/30 bg-green-400/5'
                  : 'border-white/7 bg-white/3 hover:bg-white/6'
            }`}
        >
          {/* Position */}
          <div className={`min-w-9 h-9 rounded-xl flex items-center justify-center
                           font-syne font-bold text-sm flex-shrink-0
            ${e.status === 'CALLED'  ? 'bg-cyan-400/20 text-cyan-400'  :
              e.status === 'SERVING' ? 'bg-green-400/20 text-green-400' :
              selectedId === e.id    ? 'bg-accent text-base'            : 'bg-white/10'}`}>
            {e.position || '—'}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm truncate">{e.name}</div>
            <div className="text-xs text-gray-500">{e.serviceType} · {e.token}</div>
          </div>

          {/* Right badges */}
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <span className={`status-badge status-${e.status}`}>{e.status}</span>
            {e.priority !== 'NORMAL' && (
              <span className={`status-badge priority-${e.priority}`}>{e.priority}</span>
            )}
            {e.reEntryPlacement && (
              <span className="text-[10px] text-accent2 font-bold">🔄 RE-ENTRY</span>
            )}
            <span className="text-xs text-gray-600">
              {e.estimatedWaitMinutes > 0 ? `~${e.estimatedWaitMinutes}m` : 'Next'}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
