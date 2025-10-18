import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { recordsService } from '../services/recordsService'
import type { BookRecord } from '../services/recordsService'

const STATUS_LABELS: Record<BookRecord['status'], string> = {
  Available: 'Available',
  'Checked Out': 'Checked Out',
}

const DashboardPage = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [records, setRecords] = useState<BookRecord[]>([])
  const [actionMessage, setActionMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await recordsService.list()
        setRecords(data)
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Unable to load records.')
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [])

  if (!user) {
    return (
      <main className="page">
        <section className="card">
          <h1>Session ended</h1>
          <p>Your session is no longer active. Please log in again.</p>
          <button type="button" className="button" onClick={() => navigate('/login')}>
            Go to login
          </button>
        </section>
      </main>
    )
  }

  const isReadWrite = user.role === 'readWrite'

  const handleSetStatus = async (record: BookRecord, status: BookRecord['status']) => {
    if (record.status === status) {
      return
    }

    setErrorMessage('')
    setActionMessage('')
    setUpdatingId(`${record.id}:${status}`)
    try {
      const updated = await recordsService.update(record.id, { status }, user.role)
      setRecords((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setActionMessage(
        status === 'Checked Out'
          ? `Checked out “${record.title}” to a patron.`
          : `Marked “${record.title}” as available.`,
      )
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Update failed.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="page">
      <section className="card card--wide">
        <header className="card__header">
          <h1>Welcome back</h1>
          <p>
            Signed in as <strong>{user.email}</strong> ({user.role}).
          </p>
        </header>

        <div className="dashboard__content">
          <p>
            Maintain the circulation list below. Users with write access can switch each title
            between “Available” and “Checked Out”.
          </p>

          {isLoading ? (
            <div className="banner banner--neutral">Loading records…</div>
          ) : null}

          {errorMessage ? <div className="form__error form__error--global">{errorMessage}</div> : null}

          <div className="records-table" role="table">
            <div className="records-table__header" role="row">
              <span role="columnheader">Call #</span>
              <span role="columnheader">Title</span>
              <span role="columnheader">Author</span>
              <span role="columnheader">Status</span>
              <span role="columnheader">Due date</span>
              <span role="columnheader">Notes</span>
              <span role="columnheader">Actions</span>
            </div>

            {records.map((record) => (
              <div className="records-table__row" role="row" key={record.id}>
                <span role="cell">{record.id}</span>
                <span role="cell">{record.title}</span>
                <span role="cell">{record.author}</span>
                <span role="cell" data-testid={`status-${record.id}`}>
                  {STATUS_LABELS[record.status]}
                </span>
                <span role="cell">{record.dueDate ?? '—'}</span>
                <span role="cell">{record.notes}</span>
                <span role="cell">
                  {isReadWrite ? (
                    <div className="records-table__actions">
                      <button
                        type="button"
                        className="button button--small"
                        onClick={() => handleSetStatus(record, 'Checked Out')}
                        disabled={record.status === 'Checked Out' || updatingId === `${record.id}:Checked Out`}
                      >
                        {updatingId === `${record.id}:Checked Out` ? 'Updating…' : 'Mark checked out'}
                      </button>
                      <button
                        type="button"
                        className="button button--small button--secondary"
                        onClick={() => handleSetStatus(record, 'Available')}
                        disabled={record.status === 'Available' || updatingId === `${record.id}:Available`}
                      >
                        {updatingId === `${record.id}:Available` ? 'Updating…' : 'Mark available'}
                      </button>
                    </div>
                  ) : (
                    <span className="records-table__muted">View only</span>
                  )}
                </span>
              </div>
            ))}
          </div>

          {actionMessage ? <div className="banner banner--success">{actionMessage}</div> : null}

          {!isReadWrite ? (
            <div className="banner banner--neutral">
              Upgrade to a read/write role to perform changes.
            </div>
          ) : null}

          <div className="dashboard__actions">
            <button type="button" className="button button--secondary" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default DashboardPage
