import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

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
