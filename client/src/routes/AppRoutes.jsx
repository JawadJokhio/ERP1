import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import EmployeeDashboard from '../pages/employee/Dashboard';
import HRDashboard from '../pages/hr/Dashboard';
import ManagerDashboard from '../pages/manager/Dashboard';
import ExecutiveDashboard from '../pages/executive/Dashboard';
import AdminDashboard from '../pages/admin/Dashboard';
import EmployeeList from '../pages/hr/EmployeeList';
import ProfileRequestsPage from '../pages/hr/ProfileRequests';
import AttendancePage from '../pages/attendance';
import NotificationsPage from '../pages/notifications';
import SettingsPage from '../pages/settings';
import ProfilePage from '../pages/profile';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../store/slices/authSlice';

const AppRoutes = () => {
  const user = useSelector(selectCurrentUser);
  const location = useLocation();
  const profileCompletionAllowedPaths = ['/profile', '/profile-requests'];

  if (user && user.profileCompleted === false && !profileCompletionAllowedPaths.includes(location.pathname)) {
    return <Navigate to="/profile" replace />;
  }

  const getDashboard = () => {
    switch (user?.role) {
      case 'Admin': return <AdminDashboard />;
      case 'HR': return <HRDashboard />;
      case 'Manager': return <ManagerDashboard />;
      case 'Executive': return <ExecutiveDashboard />;
      case 'Finance Manager': return <HRDashboard />; // Placeholder
      default: return <EmployeeDashboard />;
    }
  };

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/login/:role" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      
      {/* Protected Routes */}
      <Route 
        path="/dashboard" 
        element={user ? getDashboard() : <Navigate to="/login" />} 
      />
      <Route 
        path="/employee" 
        element={
          user && ['Admin', 'HR', 'Executive'].includes(user.role) 
            ? <EmployeeList title="Employees" /> 
            : <Navigate to="/dashboard" />
        } 
      />
      <Route 
        path="/team" 
        element={
          user && ['Manager', 'HR'].includes(user.role) 
            ? <EmployeeList title="Team" scope="team" /> 
            : <Navigate to="/dashboard" />
        } 
      />
      <Route 
        path="/profile-requests" 
        element={
          user && ['Admin', 'HR', 'Executive'].includes(user.role) 
            ? <ProfileRequestsPage /> 
            : <Navigate to="/dashboard" />
        } 
      />
      <Route path="/attendance" element={user ? <AttendancePage /> : <Navigate to="/login" />} />
      <Route path="/notifications" element={user ? <NotificationsPage /> : <Navigate to="/login" />} />
      <Route path="/settings" element={user ? <SettingsPage /> : <Navigate to="/login" />} />
      <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/login" />} />

      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<div className="p-8">404 - Page Not Found</div>} />
    </Routes>
  );
};

export default AppRoutes;
