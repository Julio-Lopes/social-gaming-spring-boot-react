import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../../app/hooks'
import { getErrorMessage } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormField } from '../../components/FormField'
import { AuthCard } from './AuthCard'
import { register } from './authApi'
import { setCredentials } from './authSlice'

export function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: (data) => {
      dispatch(setCredentials({ accessToken: data.accessToken, refreshToken: data.refreshToken }))
      navigate('/', { replace: true })
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    if (password !== confirmPassword) {
      setFormError('As senhas não coincidem')
      return
    }

    mutation.mutate({ username, email, password })
  }

  return (
    <AuthCard title="Criar conta">
      <form onSubmit={handleSubmit}>
        <FormField
          id="username"
          label="Nome de usuário"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
          minLength={3}
          maxLength={30}
        />
        <FormField
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <FormField
          id="password"
          label="Senha"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={8}
        />
        <FormField
          id="confirmPassword"
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          minLength={8}
        />

        {(formError || mutation.isError) && (
          <p className="mb-4 text-sm text-score-low">{formError ?? getErrorMessage(mutation.error)}</p>
        )}

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Criando...' : 'Criar conta'}
        </Button>
      </form>

      <div className="mt-4 text-sm text-muted">
        Já tem conta?{' '}
        <Link to="/login" className="text-accent hover:underline">
          Entrar
        </Link>
      </div>
    </AuthCard>
  )
}