import { ReactNode } from 'react'
import Mark from './Mark'

interface Props {
  /** Without it the name is plain text: you are already on the first page. */
  onHome?: () => void
  children: ReactNode
}

export default function Page({ onHome, children }: Props) {
  const name = (
    <>
      <Mark className="h-8 w-8" />
      Say Less
    </>
  )
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-16 md:px-8">
      <header className="flex h-20 items-center">
        {onHome ? (
          <button
            onClick={onHome}
            aria-label="Say Less, start again"
            className="inline-flex min-h-11 items-center gap-3 rounded-md text-lg font-semibold hover:text-primary"
          >
            {name}
          </button>
        ) : (
          <p className="inline-flex min-h-11 items-center gap-3 text-lg font-semibold">{name}</p>
        )}
      </header>
      <main className="pt-4 md:pt-8">{children}</main>
    </div>
  )
}
