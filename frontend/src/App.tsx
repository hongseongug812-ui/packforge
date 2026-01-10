import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import PricingPage from './pages/PricingPage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';

// Admin pages (used in unified app)
import DashboardPage from './pages/admin/DashboardPage';
import SchedulePage from './pages/admin/SchedulePage';
import EmployeeListPage from './pages/admin/hr/EmployeeListPage';
import SettlementPage from './pages/admin/finance/SettlementPage';
import CustomerListPage from './pages/admin/crm/CustomerListPage';
import MarketplacePage from './pages/admin/MarketplacePage';
import ProfilePage from './pages/admin/settings/ProfilePage';
import BrandSettingsPage from './pages/admin/settings/BrandSettingsPage';
import PackFeaturePage from './pages/admin/features/PackFeaturePage';

// Worker pages (used in unified app)
import TodayPage from './pages/worker/TodayPage';
import TaskDetailPage from './pages/worker/TaskDetailPage';
import MySalaryPage from './pages/worker/MySalaryPage';
import TimesheetPage from './pages/worker/TimesheetPage';
import AnnouncementsPage from './pages/worker/AnnouncementsPage';
import AnnouncementsManagePage from './pages/admin/AnnouncementsManagePage';
import LeaveRequestPage from './pages/worker/LeaveRequestPage';

// Unified app pages
import MessengerPage from './pages/app/MessengerPage';

import TicketExecution from './pages/portal/TicketExecution';
import ProtectedRoute from './components/ProtectedRoute';
import { useSettingsStore, applyTheme, applyCompactMode } from './store/useSettingsStore';
import './index.css';

function App() {
  const { theme, compactMode } = useSettingsStore();

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    applyCompactMode(compactMode);
  }, [compactMode]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/signup" element={<SignupPage />} />

        {/* Unified App Routes */}
        {/* Admin pages */}
        <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/app/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/app/schedule" element={<ProtectedRoute><SchedulePage /></ProtectedRoute>} />
        <Route path="/app/employees" element={<ProtectedRoute><EmployeeListPage /></ProtectedRoute>} />
        <Route path="/app/settlement" element={<ProtectedRoute><SettlementPage /></ProtectedRoute>} />
        <Route path="/app/crm" element={<ProtectedRoute><CustomerListPage /></ProtectedRoute>} />
        <Route path="/app/marketplace" element={<ProtectedRoute><MarketplacePage /></ProtectedRoute>} />
        <Route path="/app/pack/:packId" element={<ProtectedRoute><PackFeaturePage /></ProtectedRoute>} />
        <Route path="/app/announcements/manage" element={<ProtectedRoute><AnnouncementsManagePage /></ProtectedRoute>} />

        {/* Worker pages */}
        <Route path="/app/today" element={<ProtectedRoute><TodayPage /></ProtectedRoute>} />
        <Route path="/app/task/:taskId" element={<ProtectedRoute><TaskDetailPage /></ProtectedRoute>} />
        <Route path="/app/salary" element={<ProtectedRoute><MySalaryPage /></ProtectedRoute>} />
        <Route path="/app/timesheet" element={<ProtectedRoute><TimesheetPage /></ProtectedRoute>} />
        <Route path="/app/leave" element={<ProtectedRoute><LeaveRequestPage /></ProtectedRoute>} />

        {/* Common pages */}
        <Route path="/app/messenger" element={<ProtectedRoute><MessengerPage /></ProtectedRoute>} />
        <Route path="/app/announcements" element={<ProtectedRoute><AnnouncementsPage /></ProtectedRoute>} />
        <Route path="/app/settings/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/app/settings/brand" element={<ProtectedRoute><BrandSettingsPage /></ProtectedRoute>} />

        {/* Legacy redirects */}
        <Route path="/admin/*" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/worker/*" element={<Navigate to="/app/today" replace />} />

        {/* Portal */}
        <Route path="/portal/ticket/:id" element={<TicketExecution />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
