import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import * as requestApi from '../api/requestApi'
import ConfirmInline from '../components/ConfirmInline'
import Loading from '../components/Loading'
import Message from '../components/Message'
import RequestFields from '../components/RequestFields'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { formatAmount, formatDate } from '../utils/format'
import { toRequestBody, validateRemarks, validateRequest } from '../utils/validators'

const NO_MESSAGE = { type: 'success', text: '', list: [] }

// The key gives each id a fresh component, so nothing carries over between requests
export default function RequestDetailPage() {
  const { id } = useParams()
  return <RequestDetail key={id} id={id} />
}

function RequestDetail({ id }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [page, setPage] = useState({ loading: true, error: '', data: null })
  const [message, setMessage] = useState({ ...NO_MESSAGE, text: location.state?.message ?? '' })
  // One state per button: idle | running | done | failed
  const [actions, setActions] = useState({})
  const [form, setForm] = useState(null) // not null while editing
  const [errors, setErrors] = useState({})
  const [remarks, setRemarks] = useState('')
  const [remarksError, setRemarksError] = useState('')
  const inFlight = useRef(false)

  const fetchRequest = useCallback(async () => {
    try {
      const res = await requestApi.getRequest(id)
      setPage({ loading: false, error: '', data: res.data.data })
    } catch (err) {
      setPage({ loading: false, error: getErrorMessage(err), data: null })
    }
  }, [id])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRequest()
  }, [fetchRequest])

  const run = async (name, call, onSuccess) => {
    if (inFlight.current) return
    inFlight.current = true
    setActions((a) => ({ ...a, [name]: 'running' }))
    setMessage(NO_MESSAGE)

    try {
      const res = await call()
      setActions((a) => ({ ...a, [name]: 'done' }))
      if (onSuccess) {
        onSuccess()
        return
      }
      setMessage({ type: 'success', text: res.data.message, list: [] })
      setForm(null)
      await fetchRequest()
    } catch (err) {
      setActions((a) => ({ ...a, [name]: 'failed' }))
      const status = err.response?.status
      const text = getErrorMessage(err)
      if (status === 404) {
        setPage({ loading: false, error: text, data: null })
      } else {
        setMessage({ type: 'error', text, list: err.response?.data?.errors ?? [] })
        // 409: this screen is out of date
        if (status === 409) {
          setForm(null)
          await fetchRequest()
        }
      }
    } finally {
      inFlight.current = false
    }
  }

  const running = (name) => actions[name] === 'running'
  const busy = Object.values(actions).includes('running')

  const startEdit = () => {
    const { loanType, amount, tenureMonths, purpose } = page.data
    setErrors({})
    setMessage(NO_MESSAGE)
    setForm({ loanType, amount: String(amount), tenureMonths: String(tenureMonths), purpose })
  }

  const saveEdit = (e) => {
    e.preventDefault()
    const found = validateRequest(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    run('edit', () => requestApi.updateRequest(id, toRequestBody(form)))
  }

  const checkRemarks = (rejecting) => {
    const found = validateRemarks(remarks, rejecting)
    setRemarksError(found)
    return !found
  }

  const decide = (name, status) =>
    run(name, () => requestApi.decideRequest(id, { status, remarks: remarks.trim() }))

  if (page.loading) return <main><Loading /></main>

  if (!page.data) {
    return (
      <main>
        <Message text={page.error} />
        <p><Link to="/requests">Back to requests</Link></p>
      </main>
    )
  }

  const request = page.data
  const isOwner = request.user?._id === user._id
  const isAdmin = user.role === 'ADMIN'

  return (
    <main>
      <p><Link to="/requests">Back to requests</Link></p>
      <h1>{request.loanType} loan <StatusBadge status={request.status} /></h1>
      <Message type={message.type} text={message.text} errors={message.list} />

      {form ? (
        <form onSubmit={saveEdit} noValidate>
          <RequestFields form={form} errors={errors} onChange={setForm} />
          <div className="actions">
            <button disabled={busy}>{running('edit') ? 'Saving...' : 'Save changes'}</button>
            <button type="button" onClick={() => setForm(null)} disabled={busy}>Close</button>
          </div>
        </form>
      ) : (
        <dl>
          <dt>Loan type</dt><dd>{request.loanType}</dd>
          <dt>Amount</dt><dd>{formatAmount(request.amount)}</dd>
          <dt>Tenure</dt><dd>{request.tenureMonths} months</dd>
          <dt>Purpose</dt><dd>{request.purpose}</dd>
          <dt>Requested by</dt><dd>{request.user?.name} ({request.user?.email})</dd>
          <dt>Created</dt><dd>{formatDate(request.createdAt)}</dd>
          <dt>Submitted</dt><dd>{formatDate(request.submittedAt)}</dd>
          <dt>Reviewed by</dt><dd>{request.reviewedBy?.name ?? '-'}</dd>
          <dt>Reviewed at</dt><dd>{formatDate(request.reviewedAt)}</dd>
          <dt>Remarks</dt><dd>{request.remarks || '-'}</dd>
        </dl>
      )}

      {isOwner && request.status === 'DRAFT' && !form && (
        <div className="actions">
          <button type="button" onClick={startEdit} disabled={busy}>Edit</button>
          <ConfirmInline
            label="Submit"
            question="After submitting you cannot edit. Are you sure?"
            running={running('submit')}
            disabled={busy}
            onConfirm={() => run('submit', () => requestApi.submitRequest(id))}
          />
          <ConfirmInline
            label="Discard"
            running={running('discard')}
            disabled={busy}
            onConfirm={() =>
              run('discard', () => requestApi.discardRequest(id), () =>
                navigate('/requests', { state: { message: 'Draft discarded.' } }),
              )
            }
          />
        </div>
      )}

      {isOwner && request.status === 'PENDING' && (
        <div className="actions">
          <ConfirmInline
            label="Cancel"
            running={running('cancel')}
            disabled={busy}
            onConfirm={() => run('cancel', () => requestApi.cancelRequest(id))}
          />
        </div>
      )}

      {isAdmin && request.status === 'PENDING' && (
        <section>
          <label>
            Remarks
            <textarea rows="3" maxLength="300" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            {remarksError && <span className="field-error">{remarksError}</span>}
          </label>
          <div className="actions">
            <ConfirmInline
              label="Approve"
              running={running('approve')}
              disabled={busy}
              onBefore={() => checkRemarks(false)}
              onConfirm={() => checkRemarks(false) && decide('approve', 'APPROVED')}
            />
            <ConfirmInline
              label="Reject"
              running={running('reject')}
              disabled={busy}
              onBefore={() => checkRemarks(true)}
              onConfirm={() => checkRemarks(true) && decide('reject', 'REJECTED')}
            />
          </div>
        </section>
      )}
    </main>
  )
}
