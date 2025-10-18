import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import MfaPage from './pages/MfaPage'
import DashboardPage from './pages/DashboardPage'
import { RequireAuthenticated, RequirePendingMfa } from './components/RouteGuards'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<RequirePendingMfa />}>
        <Route path="/mfa" element={<MfaPage />} />
      </Route>
      <Route element={<RequireAuthenticated />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
