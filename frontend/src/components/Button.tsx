import type { ButtonHTMLAttributes } from 'react'

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`w-full rounded-lg bg-accent py-2 text-sm font-medium text-accent-contrast transition-opacity disabled:opacity-60 ${className}`}
      {...props}
    />
  )
}