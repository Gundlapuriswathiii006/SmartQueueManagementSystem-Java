import { Link } from 'react-router-dom'
import { useQueue } from '../../context/QueueContext'

export default function Header({ isAdmin = false }) {
  const { wsConnected } = useQueue()

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-8 py-4
                       bg-base/85 backdrop-blur-xl border-b border-white/7">
      <div className="flex items-center gap-3">
        <span className="text-accent text-xl">◈</span>
        <span className="font-syne font-extrabold text-lg tracking-tight">
          SmartQueue
          {isAdmin && (
            <span className="ml-2 text-xs font-bold uppercase tracking-widest
                             bg-red-500/15 text-red-400 px-2 py-0.5 rounded-md">
              Staff Panel
            </span>
          )}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Connection indicator */}
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
            wsConnected
              ? 'bg-green-400 shadow-[0_0_8px_#4ade80]'
              : 'bg-gray-600'
          }`} />
          <span className="text-xs text-gray-500 hidden sm:block">
            {wsConnected ? 'Live' : 'Connecting...'}
          </span>
        </div>

        {isAdmin ? (
          <button
            onClick={() => { sessionStorage.removeItem('staffToken'); window.location.href='/staff/login' }}
            className="btn-secondary text-sm px-4 py-2"
          >
            Logout
          </button>
        ) : (
          <Link to="/staff/login" className="btn-secondary text-sm px-4 py-2 no-underline">
            Staff Panel →
          </Link>
        )}
      </div>
    </header>
  )
}
