import React from 'react';
import { SignedIn, useUser } from '@clerk/clerk-react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import components
import LandingPage from './components/LandingPage';
import ChatUI from './components/ChatUI';
import AdminPortal from './components/AdminPortal';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isLoaded, isSignedIn } = useUser();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Main App Component
const App = () => {
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <Routes>
        {/* Public route - accessible to all */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Protected routes - require authentication */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatUI />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPortal />
            </ProtectedRoute>
          }
        />
        
        {/* Redirect to home for unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;