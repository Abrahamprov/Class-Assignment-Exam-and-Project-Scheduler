import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

// Loads a list from the API. Call reload() after a change.
export function useList(path) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  const reload = useCallback(
    () =>
      api(path)
        .then((data) => { setItems(data); setError('') })
        .catch((e) => setError(e.message)),
    [path],
  )

  useEffect(() => { reload() }, [reload])

  return { items, error, reload }
}
