import { useState } from 'react'
import { login } from '../services/api'

export default function Login({ onLogin }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.target)
    setBusy(true)
    setError('')
    try {
      onLogin(await login(form.get('username'), form.get('password')))
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <main className="page">
      <h1>Scheduler login</h1>
      <form className="form" onSubmit={submit}>
        <label>Username <input name="username" autoComplete="username" required /></label>
        <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={busy}>Log in</button>
      </form>
    </main>
  )
}
