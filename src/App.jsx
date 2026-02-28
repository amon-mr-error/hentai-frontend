import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';
import Sidebar from './components/layout/Sidebar';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import DashboardPage from './pages/DashboardPage';
import { MarketplacePage, CreateListingPage, ListingDetailPage } from './pages/MarketplacePage';
import { EscrowPage, EscrowDetailPage } from './pages/EscrowPage';
import { TasksPage, CreateTaskPage, TaskDetailPage } from './pages/TasksPage';
import {
  RentalsPage, RentalDetailPage, NotificationsPage,
  AlgorandPage, AdminPage, ProfilePage
} from './pages/OtherPages';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { isAdmin, isAuthenticated } = useAuthStore();
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  if (!isAdmin()) return <Navigate to="/" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

export default function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-body)',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: 'var(--green)', secondary: '#000' } },
          error: { iconTheme: { primary: 'var(--red)', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* Public */}
        <Route path="/login" element={isAuthenticated() ? <Navigate to="/" /> : <LoginPage />} />
        <Route path="/register" element={isAuthenticated() ? <Navigate to="/" /> : <RegisterPage />} />

        {/* Protected */}
        <Route path="/" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
        <Route path="/marketplace" element={<AppLayout><MarketplacePage /></AppLayout>} />
        <Route path="/marketplace/new" element={<ProtectedRoute><AppLayout><CreateListingPage /></AppLayout></ProtectedRoute>} />
        <Route path="/marketplace/:id" element={<AppLayout><ListingDetailPage /></AppLayout>} />

        <Route path="/escrow" element={<ProtectedRoute><AppLayout><EscrowPage /></AppLayout></ProtectedRoute>} />
        <Route path="/escrow/:id" element={<ProtectedRoute><AppLayout><EscrowDetailPage /></AppLayout></ProtectedRoute>} />

        <Route path="/tasks" element={<AppLayout><TasksPage /></AppLayout>} />
        <Route path="/tasks/new" element={<ProtectedRoute><AppLayout><CreateTaskPage /></AppLayout></ProtectedRoute>} />
        <Route path="/tasks/:id" element={<AppLayout><TaskDetailPage /></AppLayout>} />

        <Route path="/rentals" element={<ProtectedRoute><AppLayout><RentalsPage /></AppLayout></ProtectedRoute>} />
        <Route path="/rentals/:id" element={<ProtectedRoute><AppLayout><RentalDetailPage /></AppLayout></ProtectedRoute>} />

        <Route path="/notifications" element={<ProtectedRoute><AppLayout><NotificationsPage /></AppLayout></ProtectedRoute>} />
        <Route path="/algorand" element={<ProtectedRoute><AppLayout><AlgorandPage /></AppLayout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />

        <Route path="/admin" element={<AdminRoute><AppLayout><AdminPage /></AppLayout></AdminRoute>} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
