import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import * as requestApi from '../api/requestApi'
import Message from '../components/Message'
import RequestFields from '../components/RequestFields'
import { toRequestBody, validateRequest } from '../utils/validators'

export default function RequestNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ loanType: '', amount: '', tenureMonths: '', purpose: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState({ text: '', list: [] })
  const [busy, setBusy] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setFailure({ text: '', list: [] })
    const found = validateRequest(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    try {
      const res = await requestApi.createRequest(toRequestBody(form))
      navigate(`/requests/${res.data.data._id}`, {
        state: { message: 'Draft saved. Submit it when you are ready.' },
      })
    } catch (err) {
      setFailure({ text: getErrorMessage(err), list: err.response?.data?.errors ?? [] })
      setBusy(false)
    }
  }

  return (
    <main>
      <p><Link to="/requests">Back to requests</Link></p>
      <h1>New request</h1>
      <form onSubmit={save} noValidate>
        <RequestFields form={form} errors={errors} onChange={setForm} />
        <button disabled={busy}>{busy ? 'Saving...' : 'Save as draft'}</button>
      </form>
      <Message text={failure.text} errors={failure.list} />
    </main>
  )
}
