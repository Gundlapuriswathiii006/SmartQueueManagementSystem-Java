import { useQueue } from '../../context/QueueContext'
import { QueueAPI } from '../../services/api'
import toast from 'react-hot-toast'

export default function MissedAlert() {
  const { missedAlert, setMissedAlert, setMyEntry, setToken } = useQueue()
  if (!missedAlert) return null

  async function handleRejoin() {
    try {
      const { data } = await QueueAPI.rejoinQueue(missedAlert.token)
      setMyEntry(data)
      setToken(data.token)
      setMissedAlert(null)
      toast.success(`🔄 Re-entered at position #${data.position}!`)
    } catch (e) {
      toast.error('Rejoin failed. Please try manually.')
      setMissedAlert(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center
                    bg-black/85 backdrop-blur-lg animate-fade-in">
      <div className="bg-surface border border-red-500/40 rounded-3xl p-12
                      max-w-md w-[90%] text-center shadow-[0_0_60px_rgba(255,79,107,0.15)]
                      animate-popup">
        <div className="text-6xl mb-5">😟</div>
        <h2 className="font-syne font-extrabold text-2xl text-danger mb-3">
          You Missed Your Call!
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed mb-5">
          You were called but didn't arrive in time.<br />
          Don't worry — our algorithm will place you <strong className="text-white">fairly</strong>, not at the back.
        </p>
        <div className="bg-white/5 border border-white/10 rounded-xl py-3 px-5
                        font-syne font-extrabold text-2xl tracking-widest text-accent mb-6">
          {missedAlert.token}
        </div>
        <button
          onClick={handleRejoin}
          className="btn-primary w-full text-base py-4 rounded-2xl mb-3"
        >
          🔄 Rejoin Queue Now
        </button>
        <button
          onClick={() => setMissedAlert(null)}
          className="text-gray-500 text-sm hover:text-white transition-colors bg-transparent border-none cursor-pointer"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}
