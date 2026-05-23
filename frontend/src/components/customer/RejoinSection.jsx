import { useState } from 'react'
import { QueueAPI } from '../../services/api'
import { useQueue } from '../../context/QueueContext'
import toast from 'react-hot-toast'

export default function RejoinSection({ onRejoined }) {
  const [token,  setToken]  = useState('')
  const [result, setResult] = useState(null)
  const [error,  setError]  = useState('')
  const [loading,setLoading]= useState(false)
  const { setMyEntry, setToken: setCtxToken } = useQueue()

  async function handleRejoin() {
    const raw = token.trim().toUpperCase()
    setError(''); setResult(null)
    if (!raw) { setError('Please enter your old token.'); return }
    setLoading(true)
    try {
      const { data } = await QueueAPI.rejoinQueue(raw)
      setResult(data)
      toast.success(`🔄 Re-entered at position #${data.position}!`)
      setTimeout(() => {
        setMyEntry(data)
        setCtxToken(data.token)
        onRejoined(data)
      }, 2000)
    } catch (e) {
      setError(e.response?.data?.error || 'Token not found or not a no-show entry.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="pb-20 relative z-10">
      <div className="max-w-lg mx-auto px-6">
        <div className="card text-center">
          <div className="text-5xl mb-4">🔄</div>
          <h3 className="font-syne font-bold text-xl mb-2">Missed Your Call?</h3>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">
            Were you marked as no-show? Enter your old token below.<br />
            Our <strong className="text-white">Adaptive Re-Entry Algorithm</strong> will place
            you fairly — not at the back of the queue.
          </p>

          {/* Algorithm explainer */}
          <div className="bg-accent2/5 border border-accent2/15 rounded-xl p-4 mb-6 text-left space-y-3">
            {[
              ['1', 'Original wait time is credited — longer you waited, better your position.'],
              ['2', 'Return quickly (within 10 min grace) and you rejoin near the front.'],
              ['3', 'Delay too long and your position decays toward the back.'],
            ].map(([n, text]) => (
              <div key={n} className="flex items-start gap-3">
                <div className="min-w-6 h-6 rounded-full bg-accent2/15 text-accent2
                                flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {n}
                </div>
                <span className="text-gray-400 text-xs leading-relaxed">{text}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mb-3">
            <input
              className="input-field flex-1"
              placeholder="Old token: Q-XXXXXX"
              maxLength={10}
              value={token}
              onChange={e => setToken(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleRejoin()}
            />
            <button
              onClick={handleRejoin}
              disabled={loading}
              className="bg-accent2 text-base font-syne font-bold px-5 py-3 rounded-xl
                         hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent2/20
                         transition-all cursor-pointer border-none whitespace-nowrap flex-shrink-0"
            >
              {loading ? '…' : 'Rejoin →'}
            </button>
          </div>

          {error && (
            <p className="text-red-400 text-xs mt-1 text-left">{error}</p>
          )}

          {result && (
            <div className="flex items-center gap-4 bg-accent2/6 border border-accent2/25
                            rounded-xl p-4 mt-4 text-left animate-slide-in">
              <div className="min-w-14 h-14 rounded-xl bg-accent2/15 flex items-center justify-center
                              font-syne font-extrabold text-xl text-accent2 flex-shrink-0">
                #{result.position}
              </div>
              <div>
                <div className="font-medium text-sm">Position #{result.position}</div>
                <div className="text-gray-400 text-xs mt-0.5">
                  Est. wait: ~{result.estimatedWaitMinutes} min
                </div>
                <div className="text-accent2 text-xs mt-1">New token: {result.token}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
