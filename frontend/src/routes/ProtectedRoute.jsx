import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../features/auth/AuthContext'

export default function ProtectedRoute({ roles, children }) {
  const { profile, loading } = useAuth()
  const { pathname } = useLocation()
  if (loading) return <p className="p-6">Loading…</p>
  if (!profile) return <Navigate to="/login" replace state={{ from: pathname }} />
  if (roles && !roles.includes(profile.role)) return <Navigate to="/home" replace />
  return children
}
