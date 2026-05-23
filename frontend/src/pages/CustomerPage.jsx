import { useState, useEffect } from 'react'
import { QueueProvider, useQueue } from '../context/QueueContext'
import useWebSocket from '../hooks/useWebSocket'
import Header       from '../components/common/Header'
import MissedAlert  from '../components/common/MissedAlert'
import JoinForm     from '../components/customer/JoinForm'
import TokenStatus  from '../components/customer/TokenStatus'
import RejoinSection from '../components/customer/RejoinSection'
import { QueueAPI } from '../services/api'
import toast from 'react-hot-toast'

function CustomerInner() {
  const { myEntry, setMyEntry, myToken, setToken,
          handleQueueUpdate, handleStats, setWsConnected,
          setMissedAlert, clearSession } = useQueue()

  const [view, setView] = useState('join') // 'join' | 'status'

  // Restore session on load
  useEffect(() => {
    const saved = sessionStorage.getItem('queueToken')
    if (saved) {
      QueueAPI.getByToken(saved)
        .then(({ data }) => {
          if (['WAITING','CALLED','SERVING'].includes(data.status)) {
            setMyEntry(data); setToken(data.token); setView('status')
          } else {
            sessionStorage.removeItem('queueToken')
          }
        }).catch(() => sessionStorage.removeItem('queueToken'))
    }
  }, [])

  function handlePersonal(msg) {
    if (msg.type === 'CALLED') {
      toast.success('🔔 Your turn! Head to the counter now.')
      new Notification?.('Your Turn!', { body: 'Please proceed to the counter.' })
      setMyEntry(e => e ? { ...e, status: 'CALLED' } : e)

    } else if (msg.type === 'MISSED') {
      setMissedAlert(msg.payload)
      setMyEntry(e => e ? { ...e, status: 'NO_SHOW' } : e)

    } else if (msg.type === 'NEAR_TURN') {
      toast(`⏳ ${msg.payload.position} person(s) ahead of you`, { icon: '⏳' })

    } else if (msg.type === 'POSITION_UPDATE' && msg.payload?.position) {
      setMyEntry(e => e ? { ...e, ...msg.payload } : e)

    } else if (msg.type === 'RE_ENTRY_PLACED') {
      toast.success(`✅ ${msg.payload.explanation}`)
    }
  }

  const { } = useWebSocket({
    onQueueUpdate: handleQueueUpdate,
    onStats: handleStats,
    onPersonal: handlePersonal,
    token: myToken,
    onConnect: () => setWsConnected(true),
  })

  function onJoined(entry) {
    setMyEntry(entry); setToken(entry.token); setView('status')
  }

  function onBack() {
    clearSession(); setView('join')
  }

  return (
    <div className="min-h-screen bg-base">
      <div className="bg-grid" />
      {/* Decorative orbs */}
      <div className="fixed w-[700px] h-[700px] -top-48 -right-48 rounded-full opacity-15
                      bg-[radial-gradient(circle,#e8ff47,transparent_70%)] blur-[100px] pointer-events-none" />
      <div className="fixed w-[500px] h-[500px] -bottom-24 -left-24 rounded-full opacity-15
                      bg-[radial-gradient(circle,#47ffe0,transparent_70%)] blur-[100px] pointer-events-none" />

      <Header />
      <MissedAlert />

      {view === 'join' && (
        <>
          <JoinForm onJoined={onJoined} />
          <RejoinSection onRejoined={onJoined} />
        </>
      )}
      {view === 'status' && (
        <TokenStatus onBack={onBack} />
      )}

      <footer className="relative z-10 text-center py-7 border-t border-white/7 text-gray-600 text-sm">
        SmartQueue © 2025 — Real-time Queue Management System
      </footer>
    </div>
  )
}

export default function CustomerPage() {
  return <QueueProvider><CustomerInner /></QueueProvider>
}
