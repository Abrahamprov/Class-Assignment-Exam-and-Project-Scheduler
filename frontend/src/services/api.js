const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/'
const KEY = 'scheduler-token'

export const hasToken = () => Boolean(localStorage.getItem(KEY))
const clearToken = () => localStorage.removeItem(KEY)

// Turns Django's error reply into one readable sentence
function errorText(data) {
  if (!data) return 'Something went wrong.'
  return Object.entries(data)
    .map(([k, v]) => {
      const text = [v].flat().join(' ')
      if (['detail', 'clash', 'non_field_errors'].includes(k)) return text
      return `${k[0].toUpperCase()}${k.slice(1).replace('_', ' ')}: ${text}`
    })
    .join(' ')
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (hasToken()) headers.Authorization = `Token ${localStorage.getItem(KEY)}`

  let response
  try {
    response = await fetch(BASE + path, {
      method,
      headers,
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Is Django running?')
  }

  // The saved token is no longer valid: go back to the login page
  if (response.status === 401) {
    clearToken()
    window.location.reload()
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const err = new Error(errorText(data))
    err.fields = data
    throw err
  }
  return data
}

export async function login(username, password) {
  const data = await api('auth/login/', { method: 'POST', body: { username, password } })
  localStorage.setItem(KEY, data.token)
  return data.user
}

export async function changePassword(old, next) {
  const data = await api('auth/password/', { method: 'POST', body: { old, new: next } })
  localStorage.setItem(KEY, data.token)
}

export async function logout() {
  try {
    await api('auth/logout/', { method: 'POST' })
  } finally {
    clearToken()
  }
}
