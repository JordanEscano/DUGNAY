import { useState } from 'react'
import { getPref, setPref } from '../../lib/prefs'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'
import { Card, line, solid } from './parts'

function Toggle({ name, label }) {
  const [on, setOn] = useState(() => getPref(name))
  return (
    <label className="flex cursor-pointer justify-between py-3 font-bold">{label}
      <input type="checkbox" checked={on} onChange={(e) => { setOn(e.target.checked); setPref(name, e.target.checked) }} className="size-6 accent-brand" />
    </label>
  )
}

export default function AdminSettings() {
  const { signOut } = useAuth()
  const [message, setMessage] = useState('')

  async function savePassword(e) {
    e.preventDefault()
    const form = e.target
    const { current, password, confirm } = Object.fromEntries(new FormData(form))
    if (password !== confirm) return setMessage('Passwords do not match.')
    const { error } = await supabase.auth.updateUser({ password, current_password: current })
    setMessage(error?.message ?? 'Password updated')
    if (!error) form.reset()
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      <Card title="Display">
        <Toggle name="dugnay-dark" label="Dark mode" />
        <Toggle name="dugnay-large" label="Larger text" />
      </Card>
      <Card title="Change password">
        <form onSubmit={savePassword} className="space-y-3">
          <label className="block text-sm font-bold">Current password<input name="current" type="password" required autoComplete="current-password" className="field mt-1 font-normal" /></label>
          <label className="block text-sm font-bold">New password<input name="password" type="password" required minLength={8} autoComplete="new-password" className="field mt-1 font-normal" /></label>
          <label className="block text-sm font-bold">Confirm password<input name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field mt-1 font-normal" /></label>
          <button className={solid}>Update password</button>
          <p role="status">{message}</p>
        </form>
      </Card>
      <Card title="Session">
        <button onClick={signOut} className={line}>Sign out</button>
      </Card>
    </div>
  )
}