import React, { useState, useEffect } from 'react';
import { Ticket, Department, DashboardStats } from '../types';
import { api } from '../services/api';
import { TicketCard } from '../components/TicketCard';
import { TicketModal } from '../components/TicketModal';
import { NewTicketModal } from '../components/NewTicketModal';
import { ShieldCheck, Info } from 'lucide-react';

interface DashboardProps {
  currentUser: any;
  departments: Department[];
  onStatsCalculated: (stats: DashboardStats) => void;
  filters: {
    status: string;
    priority: string;
    department_id: string;
    search: string;
  };
  showNewModal: boolean;
  setShowNewModal: (show: boolean) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentUser,
  departments,
  onStatsCalculated,
  filters,
  showNewModal,
  setShowNewModal
}) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Load tickets on filter and search updates
  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await api.tickets.list({
        status: filters.status === 'All Statuses' ? '' : filters.status,
        priority: filters.priority === 'All Priorities' ? '' : filters.priority,
        department_id: filters.department_id === 'All Departments' ? '' : filters.department_id,
        search: filters.search
      });
      setTickets(data);

      // Compute statistics locally
      const total = data.length;
      const open = data.filter((t: Ticket) => t.status === 'open').length;
      const critical = data.filter((t: Ticket) => t.priority === 'critical').length;
      const closed = data.filter((t: Ticket) => t.status === 'closed').length;

      onStatsCalculated({ total, open, critical, closed });
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [filters, currentUser]);

  const handleTicketCreated = () => {
    setShowNewModal(false);
    loadTickets();
  };

  const handleTicketUpdated = () => {
    loadTickets();
  };

  if (loading && tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <svg className="animate-spin h-8 w-8 text-brand-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-sm text-slate-500 font-medium">Retrieving tickets...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Top Welcome Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Welcome back, {currentUser?.full_name}</span>
            <span className="text-xs font-bold bg-brand-500/10 text-brand-700 px-2 py-0.5 rounded-full capitalize border border-brand-500/20 flex items-center gap-1 select-none">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{currentUser?.role} Console</span>
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {currentUser?.role === 'user' 
              ? 'View and manage your active and past support tickets.' 
              : 'Review assigned cases, update SLAs, and collaborate on customer issues.'}
          </p>
        </div>
      </div>

      {/* Grid of Ticket Cards */}
      {tickets.length === 0 ? (
        <div className="bg-white border border-[#e5e7eb] rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 max-w-lg mx-auto shadow-apple mt-6">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
            <Info className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-slate-800">No support tickets found</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              We couldn't find any tickets matching your search query or filters. Create a new support ticket to get assistance.
            </p>
          </div>
          <button 
            onClick={() => setShowNewModal(true)} 
            className="apple-btn-primary mt-2 flex items-center justify-center"
          >
            Create First Ticket
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tickets.map((ticket) => (
            <TicketCard 
              key={ticket.id} 
              ticket={ticket} 
              onClick={() => setSelectedTicketId(ticket.id)}
            />
          ))}
        </div>
      )}

      {/* New Ticket Modal */}
      {showNewModal && (
        <NewTicketModal 
          departments={departments}
          onClose={() => setShowNewModal(false)}
          onTicketCreated={handleTicketCreated}
        />
      )}

      {/* Ticket Details Modal */}
      {selectedTicketId && (
        <TicketModal
          ticketId={selectedTicketId}
          currentUser={currentUser}
          departments={departments}
          onClose={() => setSelectedTicketId(null)}
          onUpdate={handleTicketUpdated}
        />
      )}
    </div>
  );
};
