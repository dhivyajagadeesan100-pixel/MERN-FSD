import { Navigate, Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import PublicOnlyRoute from './components/PublicOnlyRoute'
import RoleRoute from './components/RoleRoute'
import Loading from './components/Loading'
import { useAuth } from './context/AuthContext'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import RequestDetailPage from './pages/RequestDetailPage'
import RequestNewPage from './pages/RequestNewPage'
import RequestsPage from './pages/RequestsPage'

function HomeRedirect() {
  const { status } = useAuth()
  if (status === 'loading') return <Loading text="Checking session..." />
  return <Navigate to={status === 'authenticated' ? '/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/requests" element={<RequestsPage />} />
        <Route element={<RoleRoute role="USER" />}>
          <Route path="/requests/new" element={<RequestNewPage />} />
        </Route>
        <Route path="/requests/:id" element={<RequestDetailPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
