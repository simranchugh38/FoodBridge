import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import DonorDashboard from './pages/donor/DonorDashboard';
import CreateDonation from './pages/donor/CreateDonation';
import EditDonation from './pages/donor/EditDonation';
import NGODashboard from './pages/ngo/NGODashboard';
import BrowseDonations from './pages/ngo/BrowseDonations';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminNGOs from './pages/admin/AdminNGOs';
import AdminDonations from './pages/admin/AdminDonations';
import DonationDetails from './pages/DonationDetails';
import Profile from './pages/Profile';
import Contact from './pages/Contact';
import LoadingSpinner from './components/common/LoadingSpinner';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }
  return children;
};

// Public only route (redirect if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Donor Routes */}
      <Route path="/donor/dashboard" element={<ProtectedRoute roles={['donor']}><DonorDashboard /></ProtectedRoute>} />
      <Route path="/donor/donate" element={<ProtectedRoute roles={['donor']}><CreateDonation /></ProtectedRoute>} />
      <Route path="/donor/edit/:id" element={<ProtectedRoute roles={['donor']}><EditDonation /></ProtectedRoute>} />

      {/* NGO Routes */}
      <Route path="/ngo/dashboard" element={<ProtectedRoute roles={['ngo']}><NGODashboard /></ProtectedRoute>} />
      <Route path="/ngo/browse" element={<ProtectedRoute roles={['ngo']}><BrowseDonations /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/ngos" element={<ProtectedRoute roles={['admin']}><AdminNGOs /></ProtectedRoute>} />
      <Route path="/admin/donations" element={<ProtectedRoute roles={['admin']}><AdminDonations /></ProtectedRoute>} />

      {/* Shared */}
      <Route path="/donations/:id" element={<ProtectedRoute><DonationDetails /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                borderRadius: '12px',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontWeight: '500',
              },
            }}
          />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
