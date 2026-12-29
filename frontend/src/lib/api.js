import { supabase } from './supabaseClient'

// GET when there is no body, POST when there is
export async function api(path, body) {
  const { data } = await supabase.auth.getSession()
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${data.session?.access_token ?? ''}`,
    },
    body: body && JSON.stringify(body),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error)
  return json
}
