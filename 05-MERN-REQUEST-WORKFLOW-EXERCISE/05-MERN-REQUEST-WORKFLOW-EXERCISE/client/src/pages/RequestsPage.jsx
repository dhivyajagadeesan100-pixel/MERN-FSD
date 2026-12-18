import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import * as requestApi from '../api/requestApi'
import Loading from '../components/Loading'
import Message from '../components/Message'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { formatAmount, formatDate } from '../utils/format'

const STATUSES = ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']

export default function RequestsPage() {
  const { user } = useAuth()
  const isAdmin = user.role === 'ADMIN'
  const location = useLocation()
  const navigate = useNavigate()
  const [list, setList] = useState({ loading: true, error: '', data: [] })
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    let ignore = false
    const load = isAdmin ? requestApi.getAllRequests : requestApi.getMyRequests
    load()
      .then((res) => !ignore && setList({ loading: false, error: '', data: res.data.data }))
      .catch((err) => !ignore && setList({ loading: false, error: getErrorMessage(err), data: [] }))
    return () => {
      ignore = true
    }
  }, [isAdmin])

  const rows = list.data.filter((item) => filter === 'All' || item.status === filter)
  const options = isAdmin ? STATUSES.filter((s) => s !== 'DRAFT') : STATUSES

  return (
    <main className="wide">
      <p><Link to="/dashboard">Back to dashboard</Link></p>
      <h1>{isAdmin ? 'All requests' : 'My requests'}</h1>
      <Message type="success" text={location.state?.message} />

      <div className="toolbar">
        <label>
          Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {['All', ...options].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {!isAdmin && <button type="button" onClick={() => navigate('/requests/new')}>New request</button>}
      </div>

      {list.loading && <Loading />}
      <Message text={list.error} />
      {!list.loading && !list.error && rows.length === 0 && <p>No requests yet.</p>}

      {rows.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Loan type</th>
                <th>Amount</th>
                <th>Tenure</th>
                <th>Status</th>
                <th>Created</th>
                {isAdmin && <th>Name</th>}
                {isAdmin && <th>Email</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item._id} onClick={() => navigate(`/requests/${item._id}`)}>
                  <td>
                    <Link to={`/requests/${item._id}`} onClick={(e) => e.stopPropagation()}>
                      {item.loanType}
                    </Link>
                  </td>
                  <td>{formatAmount(item.amount)}</td>
                  <td>{item.tenureMonths} months</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>{formatDate(item.createdAt)}</td>
                  {isAdmin && <td>{item.user?.name}</td>}
                  {isAdmin && <td>{item.user?.email}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
