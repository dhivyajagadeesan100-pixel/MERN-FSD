import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/errors'
import * as v from '../utils/validators'

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' },
  { name: 'age', label: 'Age', type: 'number' },
]

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [errorList, setErrorList] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setErrorList([])

    const errors = v.collectErrors({
      name: v.validateName(form.name),
      email: v.validateEmail(form.email),
      password: v.validatePassword(form.password),
      age: v.validateAge(form.age),
    })
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      // No role field: the backend always creates a USER
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      })
      navigate('/login', { state: { message: 'Registration successful. Please log in.' } })
    } catch (err) {
      setError(getErrorMessage(err))
      setErrorList(err.response?.data?.errors ?? [])
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Register</h1>

      {error && <p className="error" role="alert">{error}</p>}
      {errorList.length > 0 && (
        <ul className="error">
          {errorList.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {FIELDS.map(({ name, label, type }) => (
          <label key={name}>
            {label}
            <input name={name} type={type} value={form[name]} onChange={handleChange} />
            {fieldErrors[name] && <span className="error">{fieldErrors[name]}</span>}
          </label>
        ))}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Register'}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </main>
  )
}
