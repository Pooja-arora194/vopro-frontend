import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import LoginPage from './pages/LoginPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import CustomerDashboard from './pages/CustomerDashboard';
import AccountPage from './pages/AccountPage';
import ContactsPage from './pages/ContactsPage';
import AgreementsPage from './pages/AgreementsPage';
import InvoicesPage from './pages/InvoicesPage';
import FilesPage from './pages/FilesPage';
import ActivityPage from './pages/ActivityPage';

const CustomerProtectedLayout = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="vopro-page-loader" role="status" aria-live="polite">
        <div className="vopro-spinner" />
        <span className="vopro-loader-text">Loading VoPro Portal...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-content">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        <Routes>
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/agreements" element={<AgreementsPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/files" element={<FilesPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route path="/*" element={<CustomerProtectedLayout />} />
    </Routes>
  );
};

export default App;
