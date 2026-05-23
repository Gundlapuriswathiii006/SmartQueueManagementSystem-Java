import { useEffect, useRef, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export default function useWebSocket({ onQueueUpdate, onStats, onPersonal, token, onConnect }) {
  const clientRef = useRef(null)

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      reconnectDelay: 4000,
      onConnect: () => {
        // Subscribe to global queue updates
        client.subscribe('/topic/queue-updates', msg => {
          const data = JSON.parse(msg.body)
          if (onQueueUpdate) onQueueUpdate(data.payload)
        })
        // Subscribe to stats
        client.subscribe('/topic/stats', msg => {
          const data = JSON.parse(msg.body)
          if (onStats) onStats(data.payload)
        })
        // Request initial data
        client.publish({ destination: '/app/queue-update-request', body: '' })
        if (onConnect) onConnect(client)
      },
      onDisconnect: () => console.log('WS disconnected'),
    })

    client.activate()
    clientRef.current = client

    return () => client.deactivate()
  }, [])

  // Subscribe to personal token channel
  useEffect(() => {
    if (!token || !clientRef.current?.connected) return
    const sub = clientRef.current.subscribe(`/topic/queue/${token}`, msg => {
      const data = JSON.parse(msg.body)
      if (onPersonal) onPersonal(data)
    })
    return () => sub?.unsubscribe()
  }, [token, clientRef.current?.connected])

  const publish = useCallback((dest, body = '') => {
    clientRef.current?.publish({ destination: dest, body: JSON.stringify(body) })
  }, [])

  return { publish, client: clientRef.current }
}
