import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Requests from './pages/Requests';
import Reports from './pages/Reports';
import { Spinner } from './components/UI';
import './index.css';

function RequireAuth({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/inventory" replace />;
  return children;
}

function AppRoutes() {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><Spinner /></div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={isAdmin ? '/dashboard' : '/inventory'} replace /> : <Login />} />

      <Route path="/dashboard" element={
        <RequireAuth adminOnly>
          <AppLayout><Dashboard /></AppLayout>
        </RequireAuth>
      } />
      <Route path="/inventory" element={
        <RequireAuth>
          <AppLayout><Inventory /></AppLayout>
        </RequireAuth>
      } />
      <Route path="/requests" element={
        <RequireAuth>
          <AppLayout><Requests /></AppLayout>
        </RequireAuth>
      } />
      <Route path="/reports" element={
        <RequireAuth adminOnly>
          <AppLayout><Reports /></AppLayout>
        </RequireAuth>
      } />

      <Route path="*" element={<Navigate to={user ? (isAdmin ? '/dashboard' : '/inventory') : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
