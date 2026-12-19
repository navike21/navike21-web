'use client'

import { SearchIcon } from '@shared/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { MESSAGE_LIMITS } from '../domain/message'
import { buildInboxHref, type InboxView } from './messageSearchParams'

const SEARCH_DELAY_MS = 300

export const InboxSearch = ({ view }: { readonly view: InboxView }) => {
  const router = useRouter()
  const [search, setSearch] = useState(view.search)

  useEffect(() => {
    if (search.trim() === view.search) return undefined
    const timer = setTimeout(() => {
      router.replace(
        buildInboxHref({ ...view, search: search.trim(), selectedId: null }),
      )
    }, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [search, view, router])

  return (
    <div className="flex h-10 items-center gap-2.5 rounded-full border border-line-subtle bg-surface-field px-3.5 focus-within:border-line-focus">
      <SearchIcon width={16} height={16} className="text-content-tertiary" />
      <label htmlFor="inbox-search" className="sr-only">
        Buscar mensajes
      </label>
      <input
        id="inbox-search"
        type="search"
        value={search}
        maxLength={MESSAGE_LIMITS.search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar por nombre, correo o texto"
        className="h-full w-full bg-transparent text-admin-body text-content-primary placeholder:text-content-tertiary focus:outline-none"
      />
    </div>
  )
}
