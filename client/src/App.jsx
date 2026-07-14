import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Contexts
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layout & Protected Route
import ProtectedRoute from './components/layout/ProtectedRoute';

// Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import LoansPage from './pages/loans/LoansPage';
import LoanFormPage from './pages/loans/LoanFormPage';
import FinancialAnalysisPage from './pages/analysis/FinancialAnalysisPage';
import AIRecommendationsPage from './pages/ai/AIRecommendationsPage';
import LetterGeneratorPage from './pages/ai/LetterGeneratorPage';
import NegotiationHistoryPage from './pages/history/NegotiationHistoryPage';
import AnalyticsDashboardPage from './pages/analytics/AnalyticsDashboardPage';
import SettingsPage from './pages/settings/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

// Root Redirect component
const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Toaster 
            position="top-right" 
            toastOptions={{
              duration: 4000,
              className: 'glass-card text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md',
              style: {
                borderRadius: '1rem',
              }
            }}
          />
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/loans" element={<ProtectedRoute><LoansPage /></ProtectedRoute>} />
            <Route path="/loans/add" element={<ProtectedRoute><LoanFormPage /></ProtectedRoute>} />
            <Route path="/loans/edit/:id" element={<ProtectedRoute><LoanFormPage /></ProtectedRoute>} />
            <Route path="/analysis" element={<ProtectedRoute><FinancialAnalysisPage /></ProtectedRoute>} />
            <Route path="/ai-recommendations" element={<ProtectedRoute><AIRecommendationsPage /></ProtectedRoute>} />
            <Route path="/letter-generator" element={<ProtectedRoute><LetterGeneratorPage /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><NegotiationHistoryPage /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><AnalyticsDashboardPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            
            {/* 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
