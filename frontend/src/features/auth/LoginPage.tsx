import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../../app/hooks'
import { getErrorMessage } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormField } from '../../components/FormField'
import { ThemeToggle } from '../../components/ThemeToggle'
import { IconDeviceGamepad2 } from '@tabler/icons-react'
import { login } from './authApi'
import { setCredentials } from './authSlice'

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      dispatch(setCredentials({ accessToken: data.accessToken, refreshToken: data.refreshToken }))
      navigate('/', { replace: true })
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    mutation.mutate({ email, password })
  }

  return (
    <div className="min-h-screen">
      {/* Topbar pill */}
      <div className="p-4">
        <header className="flex items-center justify-between gap-3 rounded-topbar border border-border bg-surface px-5 py-3 shadow-panel backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-contrast">
              <IconDeviceGamepad2 size={20} />
            </span>
            <div>
              <p className="font-display text-base font-bold leading-none">NexusPlay</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">login</p>
            </div>
          </div>
          <ThemeToggle />
        </header>
      </div>

      {/* Hero 2 colunas */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 pb-12 pt-6 lg:grid-cols-2">

        {/* Esquerda: headline + mini-cards */}
        <section className="space-y-6">
          <span className="inline-flex items-center rounded-full bg-badge-bg px-3 py-1 font-mono text-xs uppercase tracking-widest text-badge-text">
            Bem-vindo de volta
          </span>

          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            Entre na<br />sua jornada.
          </h1>

          <p className="max-w-md text-base leading-relaxed text-muted">
            Acompanhe sua biblioteca, veja o que seus amigos estão jogando e descubra seu próximo jogo favorito.
          </p>

          <div className="flex flex-wrap gap-2">
            {['6 online agora', '3 sessões ativas', 'Chat ao vivo'].map((tag) => (
              <span key={tag} className="rounded-full border border-border px-3 py-1 text-xs text-muted">
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <div className="rounded-xl border border-border bg-surface p-4 shadow-panel backdrop-blur-sm">
              <p className="text-sm font-medium text-text">Alguém zerou um jogo</p>
              <p className="mt-0.5 text-xs text-muted">há 5 minutos · nota 9.1</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-panel backdrop-blur-sm">
              <p className="text-sm font-medium text-text">3 amigos estão jogando agora</p>
              <p className="mt-0.5 text-xs text-muted">Baldur's Gate 3 · Valorant · Elden Ring</p>
            </div>
          </div>
        </section>

        {/* Direita: card de login */}
        <section className="w-full max-w-md justify-self-center rounded-panel border border-border bg-surface p-6 shadow-panel backdrop-blur-md lg:justify-self-end">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Acessar</h2>
            <span className="rounded-full bg-badge-bg px-2 py-0.5 font-mono text-xs text-badge-text">online</span>
          </div>

          <form onSubmit={handleSubmit}>
            <FormField
              id="email"
              label="E-mail"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <FormField
              id="password"
              label="Senha"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {mutation.isError && (
              <p className="mb-4 text-sm text-score-low">{getErrorMessage(mutation.error)}</p>
            )}

            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Entrando...' : 'Acessar jornada'}
            </Button>
          </form>

          <div className="mt-4 flex justify-between text-sm text-muted">
            <Link to="/esqueci-senha" className="transition-colors hover:text-accent">
              Esqueci minha senha
            </Link>
            <Link to="/cadastro" className="transition-colors hover:text-accent">
              Criar conta
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}