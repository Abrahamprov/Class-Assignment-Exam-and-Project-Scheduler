import { useState } from 'react'
import Brand from '../components/Brand'
import ThemeToggle from '../components/ThemeToggle'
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
    <main className="login-screen">
      <Brand className="login-brand" href="#home" />
      <ThemeToggle className="login-theme-toggle" />
      <section className="login-panel">
        <a className="login-back" href="#home">← Back to home</a>
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in to your<br />academic workspace.</h1>
        <p className="login-lede">Use your institution account to see your schedule and academic updates.</p>
        <form className="login-form" onSubmit={submit}>
          <label>Username<input name="username" autoComplete="username" placeholder="Your username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" placeholder="Your password" required /></label>
          {error && <p role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span>→</span></button>
        </form>
        <p className="login-help">Need help with access? Contact your institution’s support team.</p>
      </section>
      <div className="login-decoration"><span>PLAN</span><span>TRACK</span><span>FOCUS</span><i/></div>
    </main>
  )
}
