import { createContext, useContext, useState, useCallback } from 'react'

const QueueContext = createContext(null)

export function QueueProvider({ children }) {
  const [queue,        setQueue]        = useState([])
  const [stats,        setStats]        = useState({})
  const [wsConnected,  setWsConnected]  = useState(false)
  const [myEntry,      setMyEntry]      = useState(null)
  const [myToken,      setMyToken]      = useState(() => sessionStorage.getItem('queueToken') || null)
  const [missedAlert,  setMissedAlert]  = useState(null)

  const handleQueueUpdate = useCallback(payload => {
    if (payload?.queue) setQueue(payload.queue)
    if (payload?.stats) setStats(payload.stats)
  }, [])

  const handleStats = useCallback(s => {
    if (s) setStats(s)
  }, [])

  const setToken = useCallback(token => {
    setMyToken(token)
    if (token) sessionStorage.setItem('queueToken', token)
    else sessionStorage.removeItem('queueToken')
  }, [])

  const clearSession = useCallback(() => {
    setMyEntry(null)
    setToken(null)
    setMissedAlert(null)
  }, [setToken])

  return (
    <QueueContext.Provider value={{
      queue, setQueue,
      stats, setStats,
      wsConnected, setWsConnected,
      myEntry, setMyEntry,
      myToken, setToken,
      missedAlert, setMissedAlert,
      handleQueueUpdate, handleStats,
      clearSession,
    }}>
      {children}
    </QueueContext.Provider>
  )
}

export const useQueue = () => useContext(QueueContext)
