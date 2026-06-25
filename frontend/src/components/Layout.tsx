import React, { useState, useRef, useEffect } from 'react';
import { Search, LogOut, Ticket as TicketIcon } from 'lucide-react';
import { Department, DashboardStats } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  stats: DashboardStats;
  departments: Department[];
  filters: {
    status: string;
    priority: string;
    department_id: string;
    search: string;
  };
  setFilters: React.Dispatch<React.SetStateAction<{
    status: string;
    priority: string;
    department_id: string;
    search: string;
  }>>;
  onNewTicketClick: () => void;
  currentUser: any;
  onLogout: () => void;
  activeTab: 'tickets' | 'users' | 'analytics';
  setActiveTab: (tab: 'tickets' | 'users' | 'analytics') => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  stats,
  departments,
  filters,
  setFilters,
  onNewTicketClick,
  currentUser,
  onLogout,
  activeTab,
  setActiveTab
}) => {
  const userInitial = currentUser?.full_name ? currentUser.full_name.charAt(0).toUpperCase() : 'U';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-[#e5e7eb] px-6 py-3 flex items-center justify-between shadow-apple-sm">
        {/* Left: Brand logo */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('tickets')}>
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center border border-brand-400/20">
              <svg className="w-5.5 h-5.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
              </svg>
            </div>
            <span className="text-lg font-bold text-[#1d1d1f] tracking-tight">OpsCenter Support</span>
          </div>

          {/* Navigation Links for Admin / Agent */}
          {(currentUser?.role === 'admin' || currentUser?.role === 'agent') && (
            <nav className="flex items-center gap-1 text-sm font-medium border-l border-slate-200 pl-6 ml-2">
              <button
                onClick={() => setActiveTab('tickets')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  activeTab === 'tickets' 
                    ? 'text-brand-600 bg-brand-50' 
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Tickets
              </button>
              {currentUser.role === 'admin' && (
                <>
                  <button
                    onClick={() => setActiveTab('users')}
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      activeTab === 'users' 
                        ? 'text-brand-600 bg-brand-50' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Users
                  </button>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      activeTab === 'analytics' 
                        ? 'text-brand-600 bg-brand-50' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Analytics
                  </button>
                </>
              )}
            </nav>
          )}
        </div>

        {/* Center: Search input */}
        <div className="flex-1 max-w-xl mx-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tickets by ID, title, or assignee..."
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="w-full bg-[#f5f5f7] border border-transparent rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:bg-white focus:border-[#e5e7eb] focus:shadow-apple-sm transition-all text-[#1d1d1f]"
          />
        </div>

        {/* Right: Actions and Profile */}
        <div className="flex items-center gap-4">
          <button onClick={onNewTicketClick} className="apple-btn-primary flex items-center gap-1.5">
            <span className="text-lg leading-none font-light">+</span> New Ticket
          </button>
          
          {/* User profile dropdown trigger */}
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-9 h-9 rounded-full bg-brand-100 hover:bg-brand-200 border border-brand-200 text-brand-700 font-semibold flex items-center justify-center text-sm transition-colors cursor-pointer focus:outline-none"
            >
              {userInitial}
            </button>
            
            {/* Popover on click */}
            {menuOpen && (
              <div className="absolute right-0 top-full pt-2 w-48 z-50 transition-all">
                <div className="bg-white border border-slate-200 rounded-xl shadow-apple p-1">
                  <div className="px-3 py-2 text-xs border-b border-slate-100 mb-1">
                    <p className="font-bold text-slate-800 truncate">{currentUser?.full_name}</p>
                    <p className="text-slate-500 truncate capitalize mt-0.5">{currentUser?.role}</p>
                  </div>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg text-left transition-colors font-medium focus:outline-none cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <div className="flex-1 flex w-full">
        {/* Left Sidebar - Overview and Filters */}
        {activeTab === 'tickets' && (
          <aside className="w-[260px] border-r border-[#e5e7eb] bg-white p-5 flex flex-col gap-6 select-none shrink-0">
            {/* Section: Overview */}
            <div>
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">Overview</h3>
              
              <div className="grid grid-cols-2 gap-2.5">
                {/* Total */}
                <div className="bg-white border border-[#e5e7eb] rounded-xl p-3 shadow-apple-sm flex flex-col gap-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <TicketIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Total</span>
                  </div>
                  <span className="text-2xl font-bold text-slate-900 leading-tight">{stats.total}</span>
                </div>

                {/* Open */}
                <div className="bg-white border border-[#e5e7eb] rounded-xl p-3 shadow-apple-sm flex flex-col gap-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <svg className="w-3.5 h-3.5 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Open</span>
                  </div>
                  <span className="text-2xl font-bold text-slate-900 leading-tight">{stats.open}</span>
                </div>

                {/* Critical */}
                <div className="bg-red-50/40 border border-red-100 rounded-xl p-3 shadow-apple-sm flex flex-col gap-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-red-600">
                    <svg className="w-3.5 h-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span>Critical</span>
                  </div>
                  <span className="text-2xl font-bold text-red-600 leading-tight">{stats.critical}</span>
                </div>

                {/* Closed */}
                <div className="bg-white border border-[#e5e7eb] rounded-xl p-3 shadow-apple-sm flex flex-col gap-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Closed</span>
                  </div>
                  <span className="text-2xl font-bold text-slate-900 leading-tight">{stats.closed}</span>
                </div>
              </div>
            </div>

            {/* Section: Filters */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Filters</h3>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full bg-[#f5f5f7] border border-[#e5e7eb] rounded-xl px-3.5 py-2 text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-brand-500 transition-colors"
                >
                  <option value="All Statuses">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Priority</label>
                <select
                  value={filters.priority}
                  onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                  className="w-full bg-[#f5f5f7] border border-[#e5e7eb] rounded-xl px-3.5 py-2 text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-brand-500 transition-colors"
                >
                  <option value="All Priorities">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Department</label>
                <select
                  value={filters.department_id}
                  onChange={(e) => setFilters(prev => ({ ...prev, department_id: e.target.value }))}
                  className="w-full bg-[#f5f5f7] border border-[#e5e7eb] rounded-xl px-3.5 py-2 text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-brand-500 transition-colors"
                >
                  <option value="All Departments">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>
        )}

        {/* Right workspace */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
