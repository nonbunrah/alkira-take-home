import { createContext, useContext, useState } from 'react'
import { authService } from '../services/authService'
import { recordsService } from '../services/recordsService'
import type {
  AuthenticatedUser,
  LoginPayload,
  SignupPayload,
} from '../services/authService'
import type { PropsWithChildren } from 'react'

interface AuthContextValue {
  user: AuthenticatedUser | null
  pendingUser: AuthenticatedUser | null
  pendingOtp: string | null
  signup: (payload: SignupPayload) => Promise<void>
  login: (payload: LoginPayload) => Promise<void>
  completeMfa: (code: string) => Promise<void>
  resendOtp: () => Promise<void>
  logout: () => void
  reset: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [pendingUser, setPendingUser] = useState<AuthenticatedUser | null>(null)
  const [pendingOtp, setPendingOtp] = useState<string | null>(null)

  const signup = async (payload: SignupPayload) => {
    const created = await authService.signup(payload)
    setPendingUser(created.user)
    setPendingOtp(created.otp)
    setUser(null)
  }

  const login = async (payload: LoginPayload) => {
    const result = await authService.login(payload)
    setPendingUser(result.user)
    setPendingOtp(result.otp)
    setUser(null)
  }

  const completeMfa = async (code: string) => {
    if (!pendingUser) {
      throw new Error('No pending verification. Please log in again.')
    }

    const verified = await authService.verifyOtp(pendingUser.email, code)
    setUser(verified)
    setPendingUser(null)
    setPendingOtp(null)
  }

  const resendOtp = async () => {
    if (!pendingUser) {
      throw new Error('No verification session available.')
    }

    const otp = await authService.resendOtp(pendingUser.email)
    setPendingOtp(otp)
  }

  const logout = () => {
    setUser(null)
    setPendingUser(null)
    setPendingOtp(null)
  }

  const reset = () => {
    logout()
    authService.resetAll()
    recordsService.resetAll()
  }

  return (
    <AuthContext.Provider
      value={{ user, pendingUser, pendingOtp, signup, login, completeMfa, resendOtp, logout, reset }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
