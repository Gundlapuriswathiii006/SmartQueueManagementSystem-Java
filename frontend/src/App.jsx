import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import CustomerPage  from './pages/CustomerPage'
import StaffLogin    from './pages/StaffLogin'
import StaffPanel    from './pages/StaffPanel'

function ProtectedStaff({ children }) {
  const token = sessionStorage.getItem('staffToken')
  return token ? children : <Navigate to="/staff/login" replace />
}

export default function App() {
  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { background: '#111118', color: '#f0eee8', border: '1px solid rgba(255,255,255,0.1)' },
          duration: 4000,
        }}
      />
      <Routes>
        <Route path="/"             element={<CustomerPage />} />
        <Route path="/staff/login"  element={<StaffLogin />} />
        <Route path="/staff/panel"  element={<ProtectedStaff><StaffPanel /></ProtectedStaff>} />
        <Route path="*"             element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
