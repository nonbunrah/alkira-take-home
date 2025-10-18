import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export const RequirePendingMfa = () => {
  const { user, pendingUser } = useAuth()

  if (pendingUser) {
    return <Outlet />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return <Navigate to="/login" replace />
}

export const RequireAuthenticated = () => {
  const { user, pendingUser } = useAuth()

  if (user) {
    return <Outlet />
  }

  if (pendingUser) {
    return <Navigate to="/mfa" replace />
  }

  return <Navigate to="/login" replace />
}
