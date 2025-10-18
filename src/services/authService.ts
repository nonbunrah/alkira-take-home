export type UserRole = 'readOnly' | 'readWrite'

export interface SignupPayload {
  email: string
  password: string
  role: UserRole
}

export interface LoginPayload {
  email: string
  password: string
}

export interface AuthenticatedUser {
  email: string
  role: UserRole
}

export interface LoginResult {
  user: AuthenticatedUser
  otp: string
}

const users = new Map<string, SignupPayload>()
const pendingOtps = new Map<string, string>()

const normalizeEmail = (email: string) => email.trim().toLowerCase()

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString()

export const authService = {
  async signup(payload: SignupPayload): Promise<LoginResult> {
    const email = normalizeEmail(payload.email)
    if (users.has(email)) {
      throw new Error('An account with this email already exists.')
    }

    users.set(email, { ...payload, email })
    const otp = generateOtp()
    pendingOtps.set(email, otp)

    return {
      user: { email, role: payload.role },
      otp,
    }
  },

  async login(payload: LoginPayload): Promise<LoginResult> {
    const email = normalizeEmail(payload.email)
    const existing = users.get(email)

    if (!existing || existing.password !== payload.password) {
      throw new Error('Invalid email or password.')
    }

    const otp = generateOtp()
    pendingOtps.set(email, otp)

    return {
      user: { email, role: existing.role },
      otp,
    }
  },

  async verifyOtp(email: string, otp: string): Promise<AuthenticatedUser> {
    const normalizedEmail = normalizeEmail(email)
    const storedOtp = pendingOtps.get(normalizedEmail)
    const existing = users.get(normalizedEmail)

    if (!existing) {
      throw new Error('Session expired. Please log in again.')
    }

    if (!storedOtp || storedOtp !== otp) {
      throw new Error('Invalid verification code.')
    }

    pendingOtps.delete(normalizedEmail)

    return { email: normalizedEmail, role: existing.role }
  },

  async resendOtp(email: string): Promise<string> {
    const normalizedEmail = normalizeEmail(email)
    if (!users.has(normalizedEmail)) {
      throw new Error('Session expired. Please log in again.')
    }

    const otp = generateOtp()
    pendingOtps.set(normalizedEmail, otp)
    return otp
  },

  resetAll() {
    users.clear()
    pendingOtps.clear()
  },

  peekOtp(email: string): string | null {
    const normalizedEmail = normalizeEmail(email)
    return pendingOtps.get(normalizedEmail) ?? null
  },
}

export type AuthService = typeof authService
export {}
