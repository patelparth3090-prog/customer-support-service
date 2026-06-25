import React, { useState, useEffect } from 'react';
import { X, Send, Paperclip, FileText, User as UserIcon, ShieldAlert } from 'lucide-react';
import { Ticket, Comment, User, Department } from '../types';
import { api } from '../services/api';

interface TicketModalProps {
  ticketId: string;
  currentUser: any;
  departments: Department[];
  onClose: () => void;
  onUpdate: () => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({
  ticketId,
  currentUser,
  departments,
  onClose,
  onUpdate
}) => {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [updatingField, setUpdatingField] = useState<string | null>(null);

  // Fetch ticket details, comments, and agents
  const fetchData = async () => {
    try {
      const ticketData = await api.tickets.getById(ticketId);
      setTicket(ticketData);

      const commentsData = await api.comments.list(ticketId);
      setComments(commentsData);

      if (currentUser?.role === 'admin' || currentUser?.role === 'agent') {
        const usersData = await api.users.list();
        setUsers(usersData.filter(u => (u.role === 'agent' || u.role === 'admin') && u.status === 'active'));
      }
    } catch (err) {
      console.error('Error fetching modal details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [ticketId]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !ticket) return;

    setCommentLoading(true);
    try {
      const res = await api.comments.create({
        ticket_id: ticket.id,
        comment_text: newComment,
        is_internal: isInternal
      });
      setComments(prev => [...prev, res.comment]);
      setNewComment('');
      setIsInternal(false);
      onUpdate(); // trigger parent refresh to update comment count
    } catch (err) {
      alert('Failed to add comment. Please try again.');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleUpdateField = async (field: string, value: any) => {
    if (!ticket) return;
    setUpdatingField(field);

    try {
      const payload: any = {};
      payload[field] = value;
      await api.tickets.update(ticket.id, payload);
      
      // Update local ticket state
      setTicket(prev => prev ? { ...prev, ...payload } : null);
      
      // Refresh ticket detail to fetch mapped names (e.g. assignee name)
      const updatedTicket = await api.tickets.getById(ticket.id);
      setTicket(updatedTicket);
      
      onUpdate(); // trigger parent update to refresh cards
    } catch (err: any) {
      alert(`Failed to update ${field}: ${err.message}`);
    } finally {
      setUpdatingField(null);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-2xl shadow-apple max-w-sm w-full flex flex-col items-center gap-4">
          <svg className="animate-spin h-8 w-8 text-brand-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-medium text-slate-500">Loading ticket details...</span>
        </div>
      </div>
    );
  }

  if (!ticket) return null;

  const isAgentOrAdmin = currentUser?.role === 'admin' || currentUser?.role === 'agent';
  const formattedDate = new Date(ticket.created_at).toLocaleString();

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Modal Container */}
      <div className="bg-white rounded-3xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden shadow-apple-lg border border-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400">#{ticket.id}</span>
            <span className="text-slate-200">|</span>
            <span className="text-xs font-semibold text-slate-500">{ticket.department_name}</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body Split Pane */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left Column: Title, Description, Attachments, Comments */}
          <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-6">
            
            {/* Title & Desc */}
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight leading-snug">{ticket.title}</h2>
              <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {ticket.description}
              </div>
            </div>

            {/* Attachments Section */}
            {ticket.attachments && ticket.attachments.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Attachments ({ticket.attachments.length})</span>
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {ticket.attachments.map((file) => {
                    // Multer paths might be backslash separated on Windows, normalize them
                    const normalizedPath = file.file_path.replace(/\\/g, '/');
                    const downloadUrl = `http://localhost:5000/${normalizedPath}`;
                    
                    return (
                      <a 
                        key={file.id} 
                        href={downloadUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-2.5 p-3 bg-white border border-[#e5e7eb] rounded-xl hover:bg-slate-50 transition-colors group"
                      >
                        <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                        <span className="text-xs font-semibold text-slate-700 truncate group-hover:text-brand-600 transition-colors">
                          {file.file_name}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Comments Stream */}
            <div className="border-t border-slate-100 pt-6">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Activity & Conversation</h4>
              
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-4">No comments posted yet.</p>
                ) : (
                  comments.map((comment) => {
                    const cInitial = comment.full_name ? comment.full_name.charAt(0).toUpperCase() : 'U';
                    const cDate = new Date(comment.created_at).toLocaleString();
                    
                    return (
                      <div 
                        key={comment.id}
                        className={`p-4 rounded-2xl flex gap-3.5 ${
                          comment.is_internal 
                            ? 'bg-amber-50/70 border border-amber-100' 
                            : 'bg-slate-50 border border-slate-100'
                        }`}
                      >
                        {/* Avatar */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          comment.is_internal 
                            ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                            : 'bg-brand-50 text-brand-700 border border-brand-100'
                        }`}>
                          {cInitial}
                        </div>

                        {/* Text and meta */}
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-800">{comment.full_name}</span>
                              <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                                comment.role === 'admin' 
                                  ? 'bg-red-50 text-red-700' 
                                  : comment.role === 'agent' 
                                  ? 'bg-blue-50 text-blue-700' 
                                  : 'bg-slate-100 text-slate-600'
                              }`}>
                                {comment.role}
                              </span>

                              {comment.is_internal && (
                                <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-200">
                                  <ShieldAlert className="w-2.5 h-2.5" />
                                  <span>Internal Note</span>
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 font-medium">{cDate}</span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line mt-1.5">
                            {comment.comment_text}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Comment Form */}
            <div className="border-t border-slate-100 pt-5">
              <form onSubmit={handleAddComment} className="flex flex-col gap-3">
                <div className="relative">
                  <textarea
                    rows={3}
                    placeholder="Type your comment or update note..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full px-4 py-3 bg-[#f5f5f7] border border-transparent rounded-2xl text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-all text-[#1d1d1f] resize-none"
                    required
                  ></textarea>
                </div>

                <div className="flex justify-between items-center">
                  {/* Internal note option for Admin/Agent */}
                  {isAgentOrAdmin ? (
                    <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100 hover:bg-amber-100/50 transition-colors">
                      <input
                        type="checkbox"
                        checked={isInternal}
                        onChange={(e) => setIsInternal(e.target.checked)}
                        className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                      />
                      <span>Mark as Agent-only Internal Note</span>
                    </label>
                  ) : (
                    <div></div>
                  )}

                  <button
                    type="submit"
                    disabled={commentLoading}
                    className="apple-btn-primary flex items-center gap-2 py-2"
                  >
                    {commentLoading ? (
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Comment</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

          </div>

          {/* Right Column: Sidebar settings */}
          <div className="w-[280px] border-l border-slate-100 bg-[#fbfbfd] p-6 flex flex-col gap-6 overflow-y-auto select-none">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Properties</h3>

            {/* Status */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Status</label>
              {isAgentOrAdmin ? (
                <div className="relative">
                  <select
                    value={ticket.status}
                    disabled={updatingField === 'status'}
                    onChange={(e) => handleUpdateField('status', e.target.value)}
                    className="w-full bg-white border border-[#e5e7eb] rounded-xl px-3 py-2 text-sm text-[#1d1d1f] font-semibold focus:outline-none focus:border-brand-500 transition-colors disabled:opacity-60"
                  >
                    <option value="open">Open</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  {updatingField === 'status' && (
                    <div className="absolute right-8 top-1/2 -translate-y-1/2">
                      <svg className="animate-spin h-3.5 w-3.5 text-brand-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    </div>
                  )}
                </div>
              ) : (
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full capitalize bg-slate-100 text-slate-700 border border-slate-200">
                  {ticket.status}
                </span>
              )}
            </div>

            {/* Priority */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
              {isAgentOrAdmin ? (
                <div className="relative">
                  <select
                    value={ticket.priority}
                    disabled={updatingField === 'priority'}
                    onChange={(e) => handleUpdateField('priority', e.target.value)}
                    className="w-full bg-white border border-[#e5e7eb] rounded-xl px-3 py-2 text-sm text-[#1d1d1f] font-semibold focus:outline-none focus:border-brand-500 transition-colors disabled:opacity-60"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                  {updatingField === 'priority' && (
                    <div className="absolute right-8 top-1/2 -translate-y-1/2">
                      <svg className="animate-spin h-3.5 w-3.5 text-brand-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    </div>
                  )}
                </div>
              ) : (
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full capitalize bg-brand-50 text-brand-700 border border-brand-100">
                  {ticket.priority}
                </span>
              )}
            </div>

            {/* Assignee */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Assignee</label>
              {isAgentOrAdmin ? (
                <div className="relative">
                  <select
                    value={ticket.assigned_to || ''}
                    disabled={updatingField === 'assigned_to'}
                    onChange={(e) => handleUpdateField('assigned_to', e.target.value)}
                    className="w-full bg-white border border-[#e5e7eb] rounded-xl px-3 py-2 text-sm text-[#1d1d1f] font-semibold focus:outline-none focus:border-brand-500 transition-colors disabled:opacity-60"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name} ({u.role})
                      </option>
                    ))}
                  </select>
                  {updatingField === 'assigned_to' && (
                    <div className="absolute right-8 top-1/2 -translate-y-1/2">
                      <svg className="animate-spin h-3.5 w-3.5 text-brand-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <span className="text-xs font-semibold text-slate-700">
                    {ticket.assignee_name || 'Unassigned'}
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 flex flex-col gap-3 text-[11px] font-medium text-slate-400">
              <div>
                <span className="block font-semibold uppercase text-[10px] tracking-wider mb-1">Created By</span>
                <span className="text-slate-700 font-semibold">{ticket.creator_name} ({ticket.creator_email})</span>
              </div>
              <div>
                <span className="block font-semibold uppercase text-[10px] tracking-wider mb-1">Created At</span>
                <span className="text-slate-700 font-semibold">{formattedDate}</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
