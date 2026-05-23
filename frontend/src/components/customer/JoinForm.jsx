import { useState } from 'react'
import { QueueAPI } from '../../services/api'
import { useQueue } from '../../context/QueueContext'
import toast from 'react-hot-toast'

const SERVICE_TYPES = [
  { value: 'Emergency',    label: '🚨 Emergency Doctor Visit' },
  { value: 'Normal Visit', label: '🩺 Normal Doctor Visit'    },
  { value: 'Billing',      label: '💳 Billing & Payments'     },
  { value: 'Premium',      label: '⭐ Premium Service'        },
]

export default function JoinForm({ onJoined }) {
  const { stats } = useQueue()
  const [form,    setForm]    = useState({ name:'', phone:'', email:'', serviceType:'Normal Visit', notes:'' })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) { setError('Please enter your name.'); return }
    setError(''); setLoading(true)
    try {
      const { data } = await QueueAPI.joinQueue(form)
      toast.success(`🎉 Token ${data.token} — You're #${data.position} in queue!`)
      onJoined(data)
      // Request browser notification permission
      if ('Notification' in window && Notification.permission === 'default')
        Notification.requestPermission()
    } catch {
      setError('Could not join queue. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="py-20 relative z-10">
      <div className="max-w-4xl mx-auto px-6">

        {/* Hero */}
        <div className="text-center mb-14">
          <p className="text-accent text-xs uppercase tracking-[4px] font-semibold mb-4">
            No waiting room. No stress.
          </p>
          <h1 className="font-syne font-extrabold text-6xl md:text-7xl leading-tight tracking-tighter mb-5">
            Join the queue<br />
            <em className="not-italic text-accent">from anywhere.</em>
          </h1>
          <p className="text-gray-400 text-lg max-w-md mx-auto">
            Enter your details, get a token, and we'll notify you when it's your turn.
          </p>
        </div>

        {/* Form card */}
        <div className="card max-w-2xl mx-auto mb-10">
          <h2 className="font-syne font-bold text-xl mb-6">Get Your Token</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-medium">Full Name</label>
              <input className="input-field" placeholder="e.g. Priya Sharma" value={form.name} onChange={set('name')} />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-medium">Phone Number</label>
              <input className="input-field" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-medium">Email Address</label>
              <input className="input-field" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-medium">Service Type</label>
              <select className="input-field" value={form.serviceType} onChange={set('serviceType')}>
                {SERVICE_TYPES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-medium">
                Notes <span className="normal-case tracking-normal text-gray-600">(optional)</span>
              </label>
              <input className="input-field" placeholder="Briefly describe your visit…" value={form.notes} onChange={set('notes')} />
            </div>

            {error && (
              <div className="md:col-span-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="md:col-span-2 btn-primary flex items-center justify-center gap-3 py-4 text-base"
            >
              {loading ? 'Joining…' : 'Join Queue →'}
            </button>
          </form>
        </div>

        {/* Live stats */}
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-0 bg-surface border border-white/7 rounded-full px-8 py-5">
            <StatItem num={stats.waiting ?? '—'} label="Waiting" />
            <div className="w-px h-10 bg-white/10 mx-6" />
            <StatItem num={stats.serving ?? '—'} label="Being Served" />
            <div className="w-px h-10 bg-white/10 mx-6" />
            <StatItem num={stats.avgWaitMinutes ?? '—'} label="Avg Wait (min)" />
          </div>
        </div>
      </div>
    </section>
  )
}

function StatItem({ num, label }) {
  return (
    <div className="text-center">
      <div className="font-syne font-extrabold text-3xl text-accent leading-none">{num}</div>
      <div className="text-xs uppercase tracking-widest text-gray-500 mt-1">{label}</div>
    </div>
  )
}
