import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdopterDashboard from './pages/AdopterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminPets from './pages/AdminPets';
import AdminRequests from './pages/AdminRequests';
import AdminUsers from './pages/AdminUsers';
import AdminContact from './pages/AdminContact'; 
import Contact from './pages/Contact';           
import MyRequests from './pages/MyRequests';
import './index.css';


const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
};


const GlobalFooter = () => (
  <footer className="home-footer">
    <p>&copy; 2026 Stray Animal Adoption System. All Rights Reserved. Built with ❤️ for animals.</p>
  </footer>
);

function App() {
  return (
    <Router>
      <div className="app-main-wrapper">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/adopter/dashboard" element={<ProtectedRoute><AdopterDashboard /></ProtectedRoute>} />
          <Route path="/adopter/requests" element={<ProtectedRoute><MyRequests /></ProtectedRoute>} />
          <Route path="/adopter/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />

          <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/pets" element={<ProtectedRoute><AdminPets /></ProtectedRoute>} />
          <Route path="/admin/requests" element={<ProtectedRoute><AdminRequests /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/contact" element={<ProtectedRoute><AdminContact /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        <GlobalFooter />
      </div>
    </Router>
  );
}

export default App;