import { useSearchParams } from 'react-router'

/**
 * Reads and writes list settings kept in the URL (search, filter, page…).
 * Changing anything but the page goes back to page 1.
 */
export default function useListParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const set = (changes) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value === '' || value === null || value === undefined) next.delete(key)
      else next.set(key, String(value))
    }
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  return { get: (key) => searchParams.get(key) ?? '', set, replaceAll: (params) => setSearchParams(params, { replace: true }) }
}
