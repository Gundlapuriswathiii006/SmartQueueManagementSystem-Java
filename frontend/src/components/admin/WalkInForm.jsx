import { useState } from 'react'
import { QueueAPI } from '../../services/api'
import toast from 'react-hot-toast'

const SERVICE_TYPES = [
  { value: 'Emergency',    label: '🚨 Emergency Doctor Visit' },
  { value: 'Normal Visit', label: '🩺 Normal Doctor Visit'    },
  { value: 'Billing',      label: '💳 Billing & Payments'     },
  { value: 'Premium',      label: '⭐ Premium Service'        },
]

export default function WalkInForm() {
  const [form, setForm] = useState({ name:'', phone:'', serviceType:'Normal Visit', priority:'NORMAL' })
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleAdd() {
    if (!form.name.trim()) { toast.error('Name is required.'); return }
    try {
      const { data } = await QueueAPI.joinQueue(form)
      toast.success(`${form.name} added — Token: ${data.token}`)
      setForm({ name:'', phone:'', serviceType:'Normal Visit', priority:'NORMAL' })
    } catch { toast.error('Could not add walk-in.') }
  }

  return (
    <div className="p-5 space-y-4 overflow-y-auto flex-1">
      <div className="space-y-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs uppercase tracking-widest text-gray-500">Name</label>
          <input className="input-field" placeholder="Customer name" value={form.name} onChange={set('name')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs uppercase tracking-widest text-gray-500">Phone</label>
          <input className="input-field" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs uppercase tracking-widest text-gray-500">Service</label>
          <select className="input-field" value={form.serviceType} onChange={set('serviceType')}>
            {SERVICE_TYPES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs uppercase tracking-widest text-gray-500">Priority</label>
          <select className="input-field" value={form.priority} onChange={set('priority')}>
            <option value="NORMAL">Normal</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>
      <button onClick={handleAdd} className="btn-primary w-full py-3 text-sm">
        Add to Queue +
      </button>
    </div>
  )
}
