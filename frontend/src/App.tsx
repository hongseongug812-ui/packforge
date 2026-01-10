import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import PricingPage from './pages/PricingPage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import DashboardPage from './pages/admin/DashboardPage';
import SchedulePage from './pages/admin/SchedulePage';
import EmployeeListPage from './pages/admin/hr/EmployeeListPage';
import SettlementPage from './pages/admin/finance/SettlementPage';
import CustomerListPage from './pages/admin/crm/CustomerListPage';
import MarketplacePage from './pages/admin/MarketplacePage';
import ProfilePage from './pages/admin/settings/ProfilePage';
import SettingsPage from './pages/admin/settings/SettingsPage';
import BrandSettingsPage from './pages/admin/settings/BrandSettingsPage';
import PackFeaturePage from './pages/admin/features/PackFeaturePage';
import WorkerPage from './pages/worker/WorkerPage';
import TodayPage from './pages/worker/TodayPage';
import TaskDetailPage from './pages/worker/TaskDetailPage';
import MySalaryPage from './pages/worker/MySalaryPage';
import TimesheetPage from './pages/worker/TimesheetPage';
import AnnouncementsPage from './pages/worker/AnnouncementsPage';
import LeaveRequestPage from './pages/worker/LeaveRequestPage';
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
        <Route path="/" element={<LandingPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/signup" element={<SignupPage />} />
        <Route path="/admin" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/admin/schedule" element={<ProtectedRoute><SchedulePage /></ProtectedRoute>} />
        <Route path="/admin/hr/employees" element={<ProtectedRoute><EmployeeListPage /></ProtectedRoute>} />
        <Route path="/admin/finance/settlement" element={<ProtectedRoute><SettlementPage /></ProtectedRoute>} />
        <Route path="/admin/crm" element={<ProtectedRoute><CustomerListPage /></ProtectedRoute>} />
        <Route path="/admin/marketplace" element={<ProtectedRoute><MarketplacePage /></ProtectedRoute>} />
        <Route path="/admin/settings/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/admin/settings/brand" element={<ProtectedRoute><BrandSettingsPage /></ProtectedRoute>} />
        <Route path="/admin/pack/:packId/feature/:featureId" element={<ProtectedRoute><PackFeaturePage /></ProtectedRoute>} />

        {/* Worker Portal */}
        <Route path="/worker" element={<ProtectedRoute><TodayPage /></ProtectedRoute>} />
        <Route path="/worker/task/:taskId" element={<ProtectedRoute><TaskDetailPage /></ProtectedRoute>} />
        <Route path="/worker/salary" element={<ProtectedRoute><MySalaryPage /></ProtectedRoute>} />
        <Route path="/worker/timesheet" element={<ProtectedRoute><TimesheetPage /></ProtectedRoute>} />
        <Route path="/worker/announcements" element={<ProtectedRoute><AnnouncementsPage /></ProtectedRoute>} />
        <Route path="/worker/leave" element={<ProtectedRoute><LeaveRequestPage /></ProtectedRoute>} />
        <Route path="/worker/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/worker/old" element={<WorkerPage />} />

        <Route path="/portal/ticket/:id" element={<TicketExecution />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

