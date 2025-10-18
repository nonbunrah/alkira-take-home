import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { FormEvent } from 'react'

const MfaPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { pendingUser, pendingOtp, completeMfa, resendOtp } = useAuth()

  const [code, setCode] = useState('')
  const [formError, setFormError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    const state = location.state as { fromSignup?: boolean } | null
    if (state?.fromSignup) {
      setInfoMessage('Account created successfully. Enter the code we emailed you.')
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location, navigate])

  useEffect(() => {
    if (!pendingUser) {
      navigate('/login', { replace: true })
    }
  }, [pendingUser, navigate])

  if (!pendingUser) {
    return null
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setInfoMessage('')

    const sanitizedCode = code.trim()
    if (!/^[0-9]{6}$/.test(sanitizedCode)) {
      setFormError('Enter the 6-digit code we sent you.')
      return
    }

    setIsSubmitting(true)
    try {
      await completeMfa(sanitizedCode)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to verify the code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResend = async () => {
    setFormError('')
    setIsResending(true)
    try {
      await resendOtp()
      setInfoMessage('We sent you a new verification code.')
      setCode('')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Cannot resend the code right now.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <main className="page">
      <section className="card">
        <header className="card__header">
          <h1>Two-step verification</h1>
          <p>Enter the code we sent to {pendingUser.email}.</p>
        </header>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="form__field">
            <span>Verification code</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={code}
              name="otp"
              onChange={(event) => setCode(event.target.value)}
              autoFocus
            />
            <small className="form__hint">
              Check your inbox for the six-digit code we just sent.
              {pendingOtp ? (
                <span className="form__hint form__hint--demo">
                  Demo code: <strong>{pendingOtp}</strong>
                </span>
              ) : null}
            </small>
          </label>

          {formError ? <div className="form__error form__error--global">{formError}</div> : null}
          {infoMessage ? <div className="banner banner--neutral">{infoMessage}</div> : null}

          <div className="form__actions">
            <button type="submit" className="button" disabled={isSubmitting}>
              {isSubmitting ? 'Verifying…' : 'Verify and continue'}
            </button>

            <button
              type="button"
              className="link-button"
              onClick={handleResend}
              disabled={isResending || isSubmitting}
            >
              {isResending ? 'Sending…' : 'Resend code'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default MfaPage
