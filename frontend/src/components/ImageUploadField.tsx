import { useMutation } from '@tanstack/react-query'
import type { ChangeEvent } from 'react'
import { getErrorMessage } from '../api/errors'
import { uploadImage } from '../api/uploadApi'
import { resolveAssetUrl } from '../utils/resolveAssetUrl'

interface ImageUploadFieldProps {
  label: string
  value: string
  onChange: (url: string) => void
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const mutation = useMutation({
    mutationFn: uploadImage,
    onSuccess: (url) => onChange(url),
  })

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {
      mutation.mutate(file)
    }
  }

  return (
    <div className="mb-4">
      <label className="mb-1 block text-sm font-medium text-text">{label}</label>

      <div className="flex items-center gap-3">
        {value ? (
          <img src={resolveAssetUrl(value)} alt="" className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-border text-center text-[10px] text-muted">
            sem imagem
          </div>
        )}

        <div className="flex-1">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            disabled={mutation.isPending}
            className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-accent-contrast"
          />

          {mutation.isPending && <p className="mt-1 text-xs text-muted">Enviando...</p>}
          {mutation.isError && <p className="mt-1 text-xs text-score-low">{getErrorMessage(mutation.error)}</p>}
        </div>
      </div>
    </div>
  )
}