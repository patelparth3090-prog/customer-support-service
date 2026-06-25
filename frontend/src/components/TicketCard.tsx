import React from 'react';
import { MessageSquare, Clock } from 'lucide-react';
import { Ticket } from '../types';

interface TicketCardProps {
  ticket: Ticket;
  onClick: () => void;
}

// Helper to format relative time
const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
};

export const TicketCard: React.FC<TicketCardProps> = ({ ticket, onClick }) => {
  // Styles for Priority badges
  const priorityStyles = {
    low: 'bg-[#f0fdf4] text-[#16a34a]',
    medium: 'bg-[#eff6ff] text-[#2563eb]',
    high: 'bg-[#fff7ed] text-[#ea580c]',
    critical: 'bg-[#fef2f2] text-[#dc2626]',
  };

  // Styles for Status badges
  const statusStyles = {
    open: 'bg-[#eff6ff] text-[#2563eb]',
    resolved: 'bg-[#f0fdf4] text-[#16a34a]',
    closed: 'bg-[#f1f5f9] text-[#475569]',
  };

  const creatorInitial = ticket.creator_name ? ticket.creator_name.charAt(0).toUpperCase() : 'U';

  // Left vertical accent line for critical tickets
  const borderAccentClass = ticket.priority === 'critical' 
    ? 'border-l-[4px] border-l-red-500 rounded-l-[4px]' 
    : '';

  return (
    <div 
      onClick={onClick}
      className={`bg-white border border-[#e5e7eb] rounded-2xl p-5 shadow-apple cursor-pointer hover:shadow-apple-lg transition-all duration-200 flex flex-col gap-4 relative select-none ${borderAccentClass}`}
    >
      {/* Top: Ticket ID and Info */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-slate-400 tracking-wider">#{ticket.id}</span>
        <h4 className="text-[15px] font-bold text-slate-900 leading-snug line-clamp-1 hover:text-brand-500 transition-colors">
          {ticket.title}
        </h4>
      </div>

      {/* Badges Row */}
      <div className="flex flex-wrap gap-2 items-center">
        {/* Priority Badge */}
        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${priorityStyles[ticket.priority]}`}>
          {ticket.priority}
        </span>

        {/* Status Badge */}
        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${statusStyles[ticket.status]}`}>
          {ticket.status}
        </span>

        {/* Department Badge */}
        <span className="text-[11px] font-semibold text-[#475569] border border-[#e5e7eb] px-2.5 py-0.5 rounded-full bg-white">
          {ticket.department_name}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">
        {ticket.description}
      </p>

      {/* Divider */}
      <div className="border-t border-[#f1f5f9] pt-3.5 flex items-center justify-between text-xs text-slate-400 font-medium">
        {/* Creator Info */}
        <div className="flex items-center gap-2">
          <div className="w-5.5 h-5.5 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center font-bold text-[10px] text-brand-600">
            {creatorInitial}
          </div>
          <span className="text-[#334155] font-medium truncate max-w-[100px]">{ticket.creator_name}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-1.5 hover:text-slate-600">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{ticket.comment_count}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimeAgo(ticket.created_at)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
