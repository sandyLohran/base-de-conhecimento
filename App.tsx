import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { EntryForm } from './pages/EntryForm';
import { KnowledgeList } from './pages/KnowledgeList';
import { ItemDetail } from './pages/ItemDetail';
import { MeetingNotes } from './pages/MeetingNotes';
import { AIChat } from './pages/AIChat';
import { Login } from './pages/Login';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/new" element={<ProtectedRoute><EntryForm /></ProtectedRoute>} />
        <Route path="/edit/:id" element={<ProtectedRoute><EntryForm /></ProtectedRoute>} />
        <Route path="/list" element={<ProtectedRoute><KnowledgeList /></ProtectedRoute>} />
        <Route path="/item/:id" element={<ProtectedRoute><ItemDetail /></ProtectedRoute>} />
        <Route path="/meetings" element={<ProtectedRoute><MeetingNotes /></ProtectedRoute>} />
        <Route path="/ai-assistant" element={<ProtectedRoute><AIChat /></ProtectedRoute>} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;