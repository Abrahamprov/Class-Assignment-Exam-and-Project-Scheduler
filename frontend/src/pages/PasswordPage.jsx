import { useState } from 'react'
import { changePassword } from '../services/api'

export default function PasswordPage({ onDone }) {
  const [msg, setMsg] = useState('')

  async function save(e) {
    e.preventDefault()
    const form = e.target
    const f = new FormData(form)
    if (f.get('new') !== f.get('again')) {
      setMsg('The new passwords do not match.')
      return
    }
    try {
      await changePassword(f.get('old'), f.get('new'))
      setMsg('Password changed.')
      form.reset()
      if (onDone) onDone()
    } catch (err) {
      setMsg(err.message)
    }
  }

  return (
    <section>
      <header className="page-intro">
        <span className="eyebrow">Your account</span>
        <h1>Change password</h1>
        <p>Use at least 8 characters, not only numbers.</p>
      </header>
      <form className="form" onSubmit={save}>
        <label>Current password<input name="old" type="password" required /></label>
        <label>New password<input name="new" type="password" required /></label>
        <label>Repeat new password<input name="again" type="password" required /></label>
        {msg && <p role="alert">{msg}</p>}
        <button type="submit">Change password</button>
      </form>
    </section>
  )
}
