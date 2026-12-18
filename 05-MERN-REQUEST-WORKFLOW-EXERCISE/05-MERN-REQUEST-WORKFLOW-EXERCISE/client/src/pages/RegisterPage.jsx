import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import * as authApi from '../api/authApi'
import { getErrorMessage } from '../api/axiosClient'
import Message from '../components/Message'
import { validateRegister } from '../utils/validators'

const FIELDS = [
  ['name', 'Name', 'text'],
  ['email', 'Email', 'email'],
  ['password', 'Password', 'password'],
  ['age', 'Age', 'number'],
]

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState({ text: '', list: [] })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setFailure({ text: '', list: [] })
    const found = validateRegister(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    try {
      await authApi.register({ ...form, age: Number(form.age) })
      navigate('/login', { state: { message: 'Registration successful. Please log in.' } })
    } catch (err) {
      setFailure({ text: getErrorMessage(err), list: err.response?.data?.errors ?? [] })
      setBusy(false)
    }
  }

  return (
    <main>
      <h1>Register</h1>
      <Message text={failure.text} errors={failure.list} />
      <form onSubmit={submit} noValidate>
        {FIELDS.map(([name, label, type]) => (
          <label key={name}>
            {label}
            <input type={type} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
            {errors[name] && <span className="field-error">{errors[name]}</span>}
          </label>
        ))}
        <button disabled={busy}>{busy ? 'Please wait...' : 'Register'}</button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </main>
  )
}
