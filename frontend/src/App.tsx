import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';

// Layout
import Layout from '@/components/layout/Layout';
import RequireAuth from '@/components/auth/RequireAuth';

// Pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import PatientVisitsPage from '@/pages/patient/PatientVisitsPage';
import DoctorVisitsPage from '@/pages/doctor/DoctorVisitsPage';
import FinanceVisitsPage from '@/pages/finance/FinanceVisitsPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const AppRouter: React.FC = () => {
  const { user } = useAuth();

  const getDefaultRoute = () => {
    if (!user) return '/login';
    
    switch (user.role) {
      case UserRole.PATIENT:
        return '/patient/visits';
      case UserRole.DOCTOR:
        return '/doctor/visits';
      case UserRole.FINANCE:
        return '/dashboard';
      default:
        return '/login';
    }
  };

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Protected routes */}
      <Route path="/" element={
        <RequireAuth>
          <Layout />
        </RequireAuth>
      }>
        <Route index element={<Navigate to={getDefaultRoute()} replace />} />
        
        {/* Patient routes */}
        <Route path="patient/visits" element={
          <RequireAuth roles={[UserRole.PATIENT]}>
            <PatientVisitsPage />
          </RequireAuth>
        } />
        
        {/* Doctor routes */}
        <Route path="doctor/visits" element={
          <RequireAuth roles={[UserRole.DOCTOR]}>
            <DoctorVisitsPage />
          </RequireAuth>
        } />
        
        {/* Finance routes */}
        <Route path="finance/visits" element={
          <RequireAuth roles={[UserRole.FINANCE]}>
            <FinanceVisitsPage />
          </RequireAuth>
        } />
        
        <Route path="dashboard" element={
          <RequireAuth roles={[UserRole.FINANCE]}>
            <DashboardPage />
          </RequireAuth>
        } />
      </Route>
      
      {/* Catch all route */}
      <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <AppRouter />
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#fff',
                color: '#374151',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
              },
            }}
          />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;