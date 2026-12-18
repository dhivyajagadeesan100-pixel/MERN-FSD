import { Link } from 'react-router'

export default function NotAllowedPage() {
  return (
    <main>
      <h1>Not allowed</h1>
      <p>Your role cannot open this page.</p>
      <Link to="/requests">Back to requests</Link>
    </main>
  )
}
