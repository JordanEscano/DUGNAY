import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { api } from '../../lib/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [userId, setUserId] = useState(undefined) // undefined = still checking
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setProfile(null)
    setError('')
    if (userId) api('/auth/me').then(setProfile).catch((e) => setError(e.message))
  }, [userId])

  const loading = userId === undefined || Boolean(userId && !profile && !error)
  const signOut = () => supabase.auth.signOut()

  return <AuthContext.Provider value={{ profile, loading, error, signOut }}>{children}</AuthContext.Provider>
}
