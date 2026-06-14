import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormField } from '../../components/FormField'
import { AuthCard } from './AuthCard'
import { resetPassword } from './authApi'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => navigate('/login', { replace: true }),
  })

  if (!token) {
    return (
      <AuthCard title="Link inválido">
        <p className="text-sm text-muted">
          Esse link de redefinição de senha é inválido ou expirou. Solicite um novo.
        </p>

        <div className="mt-4 text-sm">
          <Link to="/esqueci-senha" className="text-accent hover:underline">
            Solicitar novo link
          </Link>
        </div>
      </AuthCard>
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    if (newPassword !== confirmPassword) {
      setFormError('As senhas não coincidem')
      return
    }

    mutation.mutate({ token, newPassword })
  }

  return (
    <AuthCard title="Redefinir senha">
      <form onSubmit={handleSubmit}>
        <FormField
          id="newPassword"
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          minLength={8}
        />
        <FormField
          id="confirmPassword"
          label="Confirmar nova senha"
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
          {mutation.isPending ? 'Salvando...' : 'Redefinir senha'}
        </Button>
      </form>
    </AuthCard>
  )
}