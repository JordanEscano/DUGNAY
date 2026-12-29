import { createClient } from '@supabase/supabase-js'

// Without "Remember me" the session lasts only until the tab is closed
const store = () => (localStorage.getItem('dugnay-forget') ? sessionStorage : localStorage)
const storage = {
  getItem: (k) => store().getItem(k),
  setItem: (k, v) => store().setItem(k, v),
  removeItem: (k) => { localStorage.removeItem(k); sessionStorage.removeItem(k) },
}

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { storage } })
