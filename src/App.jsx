import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Navbar from './components/Navbar';

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard';
import MyGoals from './pages/employee/MyGoals';
import CheckIn from './pages/employee/CheckIn';

// Manager Pages
import ManagerDashboard from './pages/manager/Dashboard';
import TeamGoals from './pages/manager/TeamGoals';
import CheckInReview from './pages/manager/CheckInReview';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import CycleManagement from './pages/admin/CycleManagement';
import AuditTrail from './pages/admin/AuditTrail';
import Reports from './pages/admin/Reports';

function AppRoutes() {
  const { currentUser } = useAuth();
  const role = currentUser.role;

  return (
    <Routes>
      {role === 'employee' && (
        <>
          <Route path="/" element={<EmployeeDashboard />} />
          <Route path="/my-goals" element={<MyGoals />} />
          <Route path="/check-in" element={<CheckIn />} />
        </>
      )}
      {role === 'manager' && (
        <>
          <Route path="/" element={<ManagerDashboard />} />
          <Route path="/team-goals" element={<TeamGoals />} />
          <Route path="/check-in-review" element={<CheckInReview />} />
        </>
      )}
      {role === 'admin' && (
        <>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/cycle-management" element={<CycleManagement />} />
          <Route path="/audit-trail" element={<AuditTrail />} />
          <Route path="/reports" element={<Reports />} />
        </>
      )}
      {/* Fallback */}
      <Route path="*" element={
        role === 'manager' ? <ManagerDashboard /> :
        role === 'admin' ? <AdminDashboard /> :
        <EmployeeDashboard />
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <AppRoutes />
          </main>
          {/* Footer */}
          <footer className="text-center py-4 text-xs text-slate-600 border-t border-white/5">
            AtomQuest Goal Portal v1.0 — Hackathon Demo
          </footer>
        </div>
      </DataProvider>
    </AuthProvider>
  );
}
