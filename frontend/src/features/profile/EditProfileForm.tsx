import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { getErrorMessage } from '../../api/errors'
import { ImageUploadField } from '../../components/ImageUploadField'
import { updateProfile } from './profileApi'
import type { UserProfileResponse } from './types'

interface EditProfileFormProps {
  profile: UserProfileResponse
  onClose: () => void
}

export function EditProfileForm({ profile, onClose }: EditProfileFormProps) {
  const queryClient = useQueryClient()
  const [bio, setBio] = useState(profile.bio ?? '')
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? '')

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      onClose()
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    mutation.mutate({ bio: bio.trim() || undefined, avatarUrl: avatarUrl.trim() || undefined })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 rounded-xl border border-border p-4">
      <ImageUploadField label="Avatar" value={avatarUrl} onChange={setAvatarUrl} />

      <div className="mb-3">
        <label htmlFor="bio" className="mb-1 block text-sm font-medium text-text">
          Bio
        </label>
        <textarea
          id="bio"
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          rows={3}
          maxLength={280}
          className="w-full resize-none rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
        />
        <p className="mt-1 text-right text-xs text-muted">{bio.length}/280</p>
      </div>

      {mutation.isError && <p className="mb-2 text-sm text-score-low">{getErrorMessage(mutation.error)}</p>}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border px-4 py-2 text-sm text-muted transition-colors hover:text-text"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-opacity disabled:opacity-60"
        >
          {mutation.isPending ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}