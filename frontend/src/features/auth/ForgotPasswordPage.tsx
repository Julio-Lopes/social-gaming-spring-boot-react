import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormField } from '../../components/FormField'
import { AuthCard } from './AuthCard'
import { forgotPassword } from './authApi'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')

  const mutation = useMutation({ mutationFn: forgotPassword })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    mutation.mutate({ email })
  }

  if (mutation.isSuccess) {
    return (
      <AuthCard title="Verifique seu e-mail">
        <p className="text-sm text-muted">
          Se existir uma conta com o e-mail <span className="text-text">{email}</span>, enviamos um link de
          redefinição de senha.
        </p>

        <div className="mt-4 text-sm">
          <Link to="/login" className="text-accent hover:underline">
            Voltar para o login
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Esqueci minha senha">
      <form onSubmit={handleSubmit}>
        <FormField
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        {mutation.isError && <p className="mb-4 text-sm text-score-low">{getErrorMessage(mutation.error)}</p>}

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Enviando...' : 'Enviar link de redefinição'}
        </Button>
      </form>

      <div className="mt-4 text-sm">
        <Link to="/login" className="text-accent hover:underline">
          Voltar para o login
        </Link>
      </div>
    </AuthCard>
  )
}