import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { getErrorMessage } from '../../api/errors'
import { ImageUploadField } from '../../components/ImageUploadField'
import { createPost } from './feedApi'

export function CreatePostForm() {
  const queryClient = useQueryClient()
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      setContent('')
      setImageUrl('')
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!content.trim() && !imageUrl.trim()) {
      return
    }

    mutation.mutate({
      content: content.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-surface p-4">
      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="O que você está jogando?"
        rows={3}
        className="w-full resize-none rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent"
      />

      <div className="mt-2">
        <ImageUploadField label="Imagem (opcional)" value={imageUrl} onChange={setImageUrl} />
      </div>

      {mutation.isError && <p className="mt-2 text-sm text-score-low">{getErrorMessage(mutation.error)}</p>}

      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-lg bg-accent px-6 py-2 text-sm font-medium text-accent-contrast transition-opacity disabled:opacity-60"
        >
          {mutation.isPending ? 'Publicando...' : 'Publicar'}
        </button>
      </div>
    </form>
  )
}