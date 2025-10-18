import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../services/authService'
import { isValidEmail, passwordMeetsRequirements } from '../utils/validation'
import type { ChangeEvent, FormEvent } from 'react'

type FieldErrors = Partial<Record<'email' | 'password', string>>

const defaultForm = {
  email: '',
  password: '',
  role: 'readOnly' as UserRole,
}

const SignupPage = () => {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [form, setForm] = useState(defaultForm)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleFieldChange =
    (field: 'email' | 'password' | 'role') =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }))
    }

  const validate = () => {
    const nextErrors: FieldErrors = {}
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!passwordMeetsRequirements(form.password)) {
      nextErrors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special characters.'
    }

    setErrors(nextErrors)
    return nextErrors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      await signup({
        email: form.email,
        password: form.password,
        role: form.role,
      })

      navigate('/mfa', {
        replace: true,
        state: { fromSignup: true },
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page">
      <section className="card">
        <header className="card__header">
          <h1>Create an account</h1>
          <p>Choose a role to control available actions after login.</p>
        </header>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="form__field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              name="email"
              onChange={handleFieldChange('email')}
              autoComplete="email"
              required
            />
            {errors.email ? <small className="form__error">{errors.email}</small> : null}
          </label>

          <label className="form__field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              name="password"
              onChange={handleFieldChange('password')}
              autoComplete="new-password"
              required
            />
            {errors.password ? (
              <small className="form__error">{errors.password}</small>
            ) : null}
          </label>

          <label className="form__field">
            <span>Role</span>
            <select name="role" value={form.role} onChange={handleFieldChange('role')}>
              <option value="readOnly">Read only</option>
              <option value="readWrite">Read / write</option>
            </select>
          </label>

          {formError ? <div className="form__error form__error--global">{formError}</div> : null}

          <button type="submit" className="button" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <footer className="card__footer">
          <button
            type="button"
            className="link-button"
            onClick={() => navigate('/login')}
            disabled={isSubmitting}
          >
            Already have an account? Log in
          </button>
        </footer>
      </section>
    </main>
  )
}

export default SignupPage
