import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import { Department, DashboardStats } from './types';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { UserManagement } from './components/UserManagement';
import { AdminAnalytics } from './components/AdminAnalytics';

export default function App() {
  // Authentication & session state
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authScreen, setAuthScreen] = useState<'login' | 'register' | 'forgot'>('login');
  const [appReady, setAppReady] = useState(false);

  // Core metadata state
  const [departments, setDepartments] = useState<Department[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ total: 0, open: 0, critical: 0, closed: 0 });
  const [activeTab, setActiveTab] = useState<'tickets' | 'users' | 'analytics'>('tickets');
  const [showNewModal, setShowNewModal] = useState(false);

  // Filters state
  const [filters, setFilters] = useState({
    status: 'All Statuses',
    priority: 'All Priorities',
    department_id: 'All Departments',
    search: '',
  });

  // Verify token and fetch session user profile
  useEffect(() => {
    const initializeApp = async () => {
      if (token) {
        try {
          const user = await api.auth.me();
          setCurrentUser(user);
          
          // Fetch departments
          const depts = await api.departments.list();
          setDepartments(depts);
        } catch (err) {
          console.error('Session restoration failed:', err);
          handleLogout();
        }
      }
      setAppReady(true);
    };

    initializeApp();
  }, [token]);

  const handleLoginSuccess = (newToken: string, user: any) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setCurrentUser(user);
    setActiveTab('tickets');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setCurrentUser(null);
    setAuthScreen('login');
  };

  if (!appReady) {
    return (
      <div className="min-h-screen w-screen bg-[#f5f5f7] flex flex-col items-center justify-center gap-4">
        <svg className="animate-spin h-8 w-8 text-brand-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-sm text-slate-500 font-medium">Initializing command center...</span>
      </div>
    );
  }

  // Render Authentication flows if not logged in
  if (!token || !currentUser) {
    if (authScreen === 'register') {
      return (
        <Register 
          onRegisterSuccess={handleLoginSuccess}
          onNavigateToLogin={() => setAuthScreen('login')}
        />
      );
    }
    if (authScreen === 'forgot') {
      return (
        <ForgotPassword 
          onNavigateToLogin={() => setAuthScreen('login')}
        />
      );
    }
    return (
      <Login 
        onLoginSuccess={handleLoginSuccess}
        onNavigateToRegister={() => setAuthScreen('register')}
        onNavigateToForgot={() => setAuthScreen('forgot')}
      />
    );
  }

  return (
    <Layout
      stats={stats}
      departments={departments}
      filters={filters}
      setFilters={setFilters}
      onNewTicketClick={() => {
        setActiveTab('tickets');
        setShowNewModal(true);
      }}
      currentUser={currentUser}
      onLogout={handleLogout}
      activeTab={activeTab}
      setActiveTab={(tab) => {
        // Clear filters when switching tabs
        if (tab !== 'tickets') {
          setFilters({
            status: 'All Statuses',
            priority: 'All Priorities',
            department_id: 'All Departments',
            search: '',
          });
        }
        setActiveTab(tab);
      }}
    >
      {activeTab === 'tickets' && (
        <Dashboard
          currentUser={currentUser}
          departments={departments}
          onStatsCalculated={setStats}
          filters={filters}
          showNewModal={showNewModal}
          setShowNewModal={setShowNewModal}
        />
      )}

      {activeTab === 'users' && currentUser.role === 'admin' && (
        <UserManagement />
      )}

      {activeTab === 'analytics' && currentUser.role === 'admin' && (
        <AdminAnalytics />
      )}
    </Layout>
  );
}
