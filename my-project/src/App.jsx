import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import About from './components/About';
import Home from './pages/Home';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import Donate from './components/donation/Donate';
import ImageMatching from './components/imageMatching/ImageMatching';
import ChildReport from './components/Report/AddReport/ChildReport';
import ParrentReport from './components/Report/AddReport/ParrentReport';
import FindChild from './components/Report/FindeHere/FindChild';
import FindParrent from './components/Report/FindeHere/FindParrent';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import ReportManagement from './components/admin/ReportManagement';
import FoundReportManagement from './components/admin/FoundReportManagement';
import ImageMatches from './components/admin/ImageMatches';

// Protected Routes
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

const ProtectedAdminRoute = ({ children }) => {
  const adminToken = localStorage.getItem('adminToken');
  return adminToken ? children : <Navigate to="/admin/login" replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <Header />
            <main className="flex-grow">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/donate" element={<Donate />} />
                <Route path="/about" element={<About />} />
                <Route path="/find/child" element={<FindChild />} />
                <Route path="/find/parent" element={<FindParrent />} />
                <Route path="/image-match" element={<ImageMatching />} />

                {/* User Protected Routes */}
                <Route path="/report/child" element={
                  <ProtectedRoute>
                    <ChildReport />
                  </ProtectedRoute>
                } />
                <Route path="/report/parent" element={
                  <ProtectedRoute>
                    <ParrentReport />
                  </ProtectedRoute>
                } />

                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={
                  <ProtectedAdminRoute>
                    <AdminDashboard />
                  </ProtectedAdminRoute>
                } />
                <Route path="/admin/users" element={
                  // <ProtectedAdminRoute>
                    <UserManagement />
                  // </ProtectedAdminRoute>
                } />
                <Route path="/admin/reports" element={
                  <ProtectedAdminRoute>
                    <ReportManagement />
                  </ProtectedAdminRoute>
                } />
                <Route path="/admin/found" element={
                  <ProtectedAdminRoute>
                    <FoundReportManagement />
                  </ProtectedAdminRoute>
                } />
                <Route path="/admin/matches" element={
                  <ProtectedAdminRoute>
                    <ImageMatches />
                  </ProtectedAdminRoute>
                } />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
