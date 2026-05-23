import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { QueueAPI } from '../services/api'

export default function StaffLogin() {
  const [pin,   setPin]   = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const navigate = useNavigate()

  function pressKey(d) {
    if (pin.length >= 4) return
    const next = pin + d
    setPin(next)
    if (next.length === 4) setTimeout(() => submit(next), 200)
  }

  function deleteKey() { setPin(p => p.slice(0,-1)); setError('') }

  async function submit(p) {
    try {
      const { data } = await QueueAPI.login(p)
      sessionStorage.setItem('staffToken', data.token)
      navigate('/staff/panel')
    } catch {
      setError('Wrong PIN. Try again.')
      setShake(true)
      setPin('')
      setTimeout(() => setShake(false), 600)
    }
  }

  // Keyboard support
  function onKey(e) {
    if (e.key >= '0' && e.key <= '9') pressKey(e.key)
    if (e.key === 'Backspace') deleteKey()
  }

  return (
    <div
      className="min-h-screen bg-base flex items-center justify-center p-4"
      onKeyDown={onKey} tabIndex={0} style={{ outline:'none' }}
      autoFocus
    >
      {/* Orbs */}
      <div className="fixed w-[600px] h-[600px] -top-48 -right-24 rounded-full opacity-15
                      bg-[radial-gradient(circle,#e8ff47,transparent_70%)] blur-[120px] pointer-events-none" />
      <div className="fixed w-[400px] h-[400px] -bottom-24 -left-24 rounded-full opacity-15
                      bg-[radial-gradient(circle,#47ffe0,transparent_70%)] blur-[120px] pointer-events-none" />

      <div className="relative z-10 bg-surface border border-white/8 rounded-3xl
                      p-12 w-full max-w-sm text-center shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
        <div className="text-5xl mb-5">🔐</div>
        <h1 className="font-syne font-extrabold text-2xl mb-2">Staff Access</h1>
        <p className="text-gray-400 text-sm mb-8">Enter your 4-digit PIN to access the control panel</p>

        {/* PIN dots */}
        <div className={`flex justify-center gap-4 mb-8 ${shake ? 'animate-[shake_0.3s_ease]' : ''}`}>
          {[0,1,2,3].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full border-2 transition-all duration-200
              ${i < pin.length
                ? shake ? 'bg-red-400 border-red-400 shadow-[0_0_10px_#f87171]'
                         : 'bg-accent border-accent shadow-[0_0_10px_rgba(232,255,71,0.5)]'
                : 'border-white/20 bg-transparent'}`}
            />
          ))}
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[1,2,3,4,5,6,7,8,9].map(n => (
            <button key={n} onClick={() => pressKey(String(n))}
              className="bg-white/5 border border-white/8 rounded-xl font-syne font-bold
                         text-xl py-5 cursor-pointer hover:bg-white/10 hover:scale-105
                         active:scale-95 transition-all">
              {n}
            </button>
          ))}
          <div />
          <button onClick={() => pressKey('0')}
            className="bg-white/5 border border-white/8 rounded-xl font-syne font-bold
                       text-xl py-5 cursor-pointer hover:bg-white/10 hover:scale-105
                       active:scale-95 transition-all">
            0
          </button>
          <button onClick={deleteKey}
            className="bg-white/5 border border-white/8 rounded-xl font-syne font-bold
                       text-base py-5 cursor-pointer hover:bg-white/10 hover:scale-105
                       active:scale-95 transition-all">
            ⌫
          </button>
        </div>

        <div className="min-h-5 text-red-400 text-sm mb-4">{error}</div>
        <Link to="/" className="text-gray-500 text-sm hover:text-white transition-colors no-underline">
          ← Back to Customer Portal
        </Link>
      </div>

      <style>{`@keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-8px)} 75%{transform:translateX(8px)} }`}</style>
    </div>
  )
}
