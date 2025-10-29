import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { LoginForm } from './components/auth/LoginForm'
import { SignupForm } from './components/auth/SignupForm'
import { Dashboard } from './pages/Dashboard'
import { InvitationPage } from './components/invitation/InvitationPage'
import { GuestManagementPage } from './components/guest-management/GuestManagementPage'
import { ReportingPage } from './components/reporting/ReportingPage'
import { ExpenseTrackerPage } from './pages/ExpenseTrackerPage'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginForm />} />
            <Route path="/signup" element={<SignupForm />} />
            <Route path="/invitation/:token" element={<InvitationPage />} />
            
            {/* Protected routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/manage-guests" 
              element={
                <ProtectedRoute>
                  <GuestManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/expenses" 
              element={
                <ProtectedRoute>
                  <ExpenseTrackerPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/reports/:weddingId" 
              element={
                <ProtectedRoute>
                  <ReportingPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Catch all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App