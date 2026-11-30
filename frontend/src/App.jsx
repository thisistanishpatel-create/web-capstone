import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import PackageDetail from './pages/PackageDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import MyBookings from './pages/MyBookings';
import AgencyDashboard from './pages/AgencyDashboard';
import AgencyPackages from './pages/AgencyPackages';
import PackageForm from './pages/PackageForm';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/packages/:id" element={<PackageDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/my-bookings" element={<ProtectedRoute roles={['traveller']}><MyBookings /></ProtectedRoute>} />
          <Route path="/agency" element={<ProtectedRoute roles={['agency']}><AgencyDashboard /></ProtectedRoute>} />
          <Route path="/agency/packages" element={<ProtectedRoute roles={['agency']}><AgencyPackages /></ProtectedRoute>} />
          <Route path="/agency/packages/new" element={<ProtectedRoute roles={['agency']}><PackageForm /></ProtectedRoute>} />
          <Route path="/agency/packages/:id/edit" element={<ProtectedRoute roles={['agency']}><PackageForm /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
