import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, passwordMeetsRequirements } from '../utils/validation'
import type { FormEvent } from 'react'

type LocationState = {
  signupMessage?: string
}

type FieldErrors = Partial<Record<'email' | 'password', string>>

const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const state = location.state as LocationState | null
    if (state?.signupMessage) {
      setSuccessMessage(state.signupMessage)
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.pathname, location.state, navigate])

  const validate = () => {
    const nextErrors: FieldErrors = {}
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!passwordMeetsRequirements(password)) {
      nextErrors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special characters.'
    }

    setErrors(nextErrors)
    return nextErrors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setSuccessMessage('')

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    try {
      await login({ email, password })
      navigate('/mfa')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page">
      <section className="card">
        <header className="card__header">
          <h1>Log in</h1>
          <p>Enter your credentials to continue to the MFA step.</p>
        </header>

        {successMessage ? (
          <div className="banner banner--success">{successMessage}</div>
        ) : null}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="form__field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              name="email"
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            {errors.email ? <small className="form__error">{errors.email}</small> : null}
          </label>

          <label className="form__field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              name="password"
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {errors.password ? (
              <small className="form__error">{errors.password}</small>
            ) : null}
          </label>

          {formError ? <div className="form__error form__error--global">{formError}</div> : null}

          <button type="submit" className="button" disabled={isSubmitting}>
            {isSubmitting ? 'Checking credentials…' : 'Continue'}
          </button>
        </form>

        <footer className="card__footer">
          <button
            type="button"
            className="link-button"
            onClick={() => navigate('/signup')}
            disabled={isSubmitting}
          >
            Need an account? Sign up
          </button>
        </footer>
      </section>
    </main>
  )
}

export default LoginPage
