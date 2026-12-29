import { supabase } from '../config/supabase.js'

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Sign in first' })
  const { data, error } = await supabase.auth.getUser(token)
  if (error) return res.status(401).json({ error: 'Your session expired. Sign in again.' })
  const { data: profile } = await supabase
    .from('profiles').select('id, full_name, role, status').eq('id', data.user.id).single()
  if (!profile || profile.status === 'suspended') return res.status(403).json({ error: 'This account has no access' })
  req.profile = profile
  next()
}
