import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { processTwitchCallback } from './twitchApi'

export function TwitchCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const processed = useRef(false)

  useEffect(() => {
    if (processed.current) {
      return
    }

    processed.current = true

    const code = searchParams.get('code')
    const error = searchParams.get('error')

    if (error || !code) {
      navigate('/perfil?twitch=error', { replace: true })
      return
    }

    processTwitchCallback(code)
      .then(() => navigate('/perfil?twitch=success', { replace: true }))
      .catch(() => navigate('/perfil?twitch=error', { replace: true }))
  }, [searchParams, navigate])

  return (
    <div className="flex h-screen items-center justify-center">
      <p className="text-sm text-muted">Conectando conta Twitch...</p>
    </div>
  )
}