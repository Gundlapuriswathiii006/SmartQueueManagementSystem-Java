import { QueueAPI } from '../../services/api'
import toast from 'react-hot-toast'

const PRIORITIES = ['NORMAL','HIGH','URGENT']

export default function CustomerDetail({ entry, onClose, onRefresh }) {
  if (!entry) return (
    <div className="flex flex-col items-center justify-center h-full text-center p-10 text-gray-600">
      <div className="text-6xl opacity-20 mb-4">◎</div>
      <p>Select a customer to view details and take actions.</p>
    </div>
  )

  const act = (fn, msg) => async () => {
    try { await fn(); toast.success(msg); onRefresh(); onClose() }
    catch (e) { toast.error(e.response?.data?.error || 'Action failed.') }
  }

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">

      {/* Token */}
      <div className="text-center font-syne font-extrabold text-3xl tracking-[3px]
                      text-accent bg-accent/10 py-3 rounded-xl">
        {entry.token}
      </div>

      {/* Info rows */}
      <div className="space-y-2">
        {[
          ['Name',        entry.name],
          ['Phone',       entry.phone || '—'],
          ['Email',       entry.email || '—'],
          ['Service',     entry.serviceType],
          ['Position',    `#${entry.position}`],
          ['Status',      <span className={`status-badge status-${entry.status}`}>{entry.status}</span>],
          ['Joined',      entry.joinedAt ? new Date(entry.joinedAt).toLocaleTimeString() : '—'],
          ['Called',      entry.calledAt ? new Date(entry.calledAt).toLocaleTimeString() : '—'],
          ...(entry.reEntryPlacement ? [
            ['Re-Entry',    <span className="text-accent2 text-xs">✓ Algorithm Placed</span>],
            ['No-Show #',   entry.noShowCount],
          ] : []),
          ...(entry.notes ? [['Notes', entry.notes]] : []),
        ].map(([k, v], i) => (
          <div key={i} className="flex justify-between items-center px-3 py-2.5
                                   bg-white/3 border border-white/7 rounded-lg">
            <span className="text-xs uppercase tracking-widest text-gray-500">{k}</span>
            <span className="text-sm font-medium text-right max-w-[60%]">{v}</span>
          </div>
        ))}
      </div>

      {/* Priority */}
      <div>
        <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">Priority</p>
        <div className="flex gap-2">
          {PRIORITIES.map(p => (
            <button
              key={p}
              onClick={async () => {
                try { await QueueAPI.updatePriority(entry.id, p); toast.success(`Priority: ${p}`); onRefresh() }
                catch { toast.error('Failed.') }
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider
                          border transition-all cursor-pointer
                ${entry.priority === p
                  ? p === 'URGENT' ? 'border-red-400 bg-red-400/10 text-red-400'
                    : p === 'HIGH' ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400'
                    : 'border-white/30 bg-white/10 text-white'
                  : 'border-white/10 bg-transparent text-gray-500 hover:border-white/20'}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div>
        <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">Actions</p>
        <div className="flex flex-col gap-2">
          {entry.status === 'WAITING' && (
            <button onClick={act(() => QueueAPI.callNext(), 'Customer called!')}
              className="btn-primary py-3 text-sm">📣 Call This Customer</button>
          )}
          {entry.status === 'CALLED' && (<>
            <button onClick={act(() => QueueAPI.startServing(entry.id), 'Service started!')}
              className="btn-primary py-3 text-sm">▶ Start Serving</button>
            <button onClick={act(() => QueueAPI.noShow(entry.id), 'Marked as no-show.')}
              className="btn-secondary py-3 text-sm">✗ Mark No-Show</button>
          </>)}
          {entry.status === 'SERVING' && (
            <button onClick={act(() => QueueAPI.complete(entry.id), 'Service completed!')}
              className="btn-primary py-3 text-sm">✓ Complete Service</button>
          )}
          {['WAITING','CALLED'].includes(entry.status) && (
            <button onClick={async () => {
              if (!confirm('Cancel this ticket?')) return
              act(() => QueueAPI.cancel(entry.id), 'Ticket cancelled.')()
            }} className="btn-danger py-3 text-sm">Cancel Ticket</button>
          )}
          {entry.status === 'NO_SHOW' && (
            <div className="bg-accent2/6 border border-accent2/20 rounded-xl p-4 space-y-2">
              <p className="text-accent2 text-xs font-bold">🔄 Adaptive Re-Entry Algorithm</p>
              <p className="text-gray-400 text-xs">
                Customer missed their call. Re-entry places them fairly — not at the back.
              </p>
              <button
                onClick={act(() => QueueAPI.rejoinQueue(entry.token), 'Re-entry placed!')}
                className="w-full bg-accent2 text-base font-syne font-bold py-2.5 rounded-xl
                           hover:-translate-y-0.5 transition-all cursor-pointer border-none text-sm"
              >
                Place with Re-Entry Algorithm
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
