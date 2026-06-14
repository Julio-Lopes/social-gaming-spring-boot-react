import { Client, type IMessage } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { store } from '../app/store'

let client: Client | null = null
const onConnectCallbacks = new Set<() => void>()

function getWsUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL as string
  return `${apiUrl}/ws`
}

function ensureClient(): Client {
  if (!client) {
    client = new Client({
      webSocketFactory: () => new SockJS(getWsUrl()),
      reconnectDelay: 5000,
    })

    client.onConnect = () => {
      onConnectCallbacks.forEach((callback) => callback())
    }
  }

  return client
}

export function connectStomp(): Client {
  const stompClient = ensureClient()

  if (!stompClient.active) {
    const token = store.getState().auth.accessToken
    stompClient.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {}
    stompClient.activate()
  }

  return stompClient
}

export function disconnectStomp(): void {
  onConnectCallbacks.clear()

  if (client?.active) {
    client.deactivate()
  }

  client = null
}

/**
 * Inscreve-se em um destino STOMP, conectando o cliente se necessário.
 * Retorna uma função de limpeza que cancela a inscrição.
 */
export function subscribeTopic(destination: string, callback: (message: IMessage) => void): () => void {
  const stompClient = connectStomp()
  let subscription: { unsubscribe: () => void } | undefined

  const doSubscribe = () => {
    subscription = stompClient.subscribe(destination, callback)
  }

  if (stompClient.connected) {
    doSubscribe()
  } else {
    onConnectCallbacks.add(doSubscribe)
  }

  return () => {
    subscription?.unsubscribe()
    onConnectCallbacks.delete(doSubscribe)
  }
}

export function publish(destination: string, body: unknown): void {
  const stompClient = connectStomp()

  const send = () => stompClient.publish({ destination, body: JSON.stringify(body) })

  if (stompClient.connected) {
    send()
    return
  }

  const onceConnected = () => {
    send()
    onConnectCallbacks.delete(onceConnected)
  }

  onConnectCallbacks.add(onceConnected)
}