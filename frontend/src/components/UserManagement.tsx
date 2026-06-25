import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Shield, UserX, UserCheck, X } from 'lucide-react';
import { User, UserRole, UserStatus } from '../types';
import { api } from '../services/api';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [status, setStatus] = useState<UserStatus>('active');
  const [error, setError] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      const data = await api.users.list();
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFullName('');
    setEmail('');
    setPassword('');
    setRole('user');
    setStatus('active');
    setError(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFullName(user.full_name);
    setEmail(user.email);
    setPassword('');
    setRole(user.role);
    setStatus(user.status);
    setError(null);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return;
    try {
      await api.users.delete(id);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const handleToggleStatus = async (user: User) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    try {
      await api.users.update(user.id, {
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        status: nextStatus
      });
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: nextStatus } : u));
    } catch (err: any) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || (!editingUser && !password)) {
      setError('All fields are required.');
      return;
    }

    setSubmitLoading(true);
    setError(null);

    const payload = {
      email,
      full_name: fullName,
      role,
      status,
      password: password || undefined
    };

    try {
      if (editingUser) {
        // Edit User
        const res = await api.users.update(editingUser.id, payload);
        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...res.user } : u));
      } else {
        // Add User
        const res = await api.users.create(payload);
        setUsers(prev => [res.user, ...prev]);
      }
      setModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Operation failed.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <svg className="animate-spin h-8 w-8 text-brand-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-sm text-slate-500 font-medium">Retrieving user database...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top action bar */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">User Management</h2>
          <p className="text-xs text-slate-500 mt-1">Configure account access, modify roles, and create support agents.</p>
        </div>
        <button onClick={handleOpenAdd} className="apple-btn-primary flex items-center gap-1.5 py-2">
          <Plus className="w-4 h-4" />
          <span>Add User</span>
        </button>
      </div>

      {/* Users Table Card */}
      <div className="bg-white border border-[#e5e7eb] rounded-2xl shadow-apple overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider select-none">
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined At</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {users.map((user) => {
                const initial = user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U';
                
                return (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* User profile with initial badge */}
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center text-xs font-bold text-brand-600">
                        {initial}
                      </div>
                      <span className="font-semibold text-slate-800">{user.full_name}</span>
                    </td>

                    {/* Email */}
                    <td className="px-6 py-4 font-medium text-slate-600">{user.email}</td>

                    {/* Role badge */}
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        user.role === 'admin' 
                          ? 'bg-red-50 text-red-700 border border-red-100' 
                          : user.role === 'agent' 
                          ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                          : 'bg-slate-50 text-slate-600 border border-slate-100'
                      }`}>
                        {user.role}
                      </span>
                    </td>

                    {/* Status badge */}
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        user.status === 'active'
                          ? 'bg-green-50 text-green-700 border border-green-100'
                          : 'bg-red-50 text-red-600 border border-red-100'
                      }`}>
                        {user.status}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td className="px-6 py-4 text-xs font-medium text-slate-400 select-none">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>

                    {/* Row Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {/* Toggle Status */}
                        <button 
                          onClick={() => handleToggleStatus(user)}
                          title={user.status === 'active' ? 'Deactivate Account' : 'Activate Account'}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            user.status === 'active' 
                              ? 'hover:bg-amber-50 hover:text-amber-600 border-transparent' 
                              : 'hover:bg-green-50 hover:text-green-600 border-transparent'
                          }`}
                        >
                          {user.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>

                        {/* Edit */}
                        <button 
                          onClick={() => handleOpenEdit(user)}
                          title="Edit User details"
                          className="p-1.5 hover:bg-slate-100 hover:text-slate-900 rounded-lg text-slate-400 border border-transparent transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        {/* Delete */}
                        <button 
                          onClick={() => handleDelete(user.id)}
                          title="Delete User account"
                          className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg text-slate-400 border border-transparent transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-apple-lg border border-slate-200 overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 select-none">
              <span className="text-base font-bold text-slate-800">
                {editingUser ? 'Edit User Profile' : 'Add New User'}
              </span>
              <button 
                onClick={() => setModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 font-medium">
                  {error}
                </div>
              )}

              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="apple-input bg-[#f5f5f7] focus:bg-white text-sm"
                  placeholder="e.g. Rohil Sohla"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="apple-input bg-[#f5f5f7] focus:bg-white text-sm"
                  placeholder="e.g. rohit@company.com"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Password {editingUser && <span className="text-[10px] text-slate-400">(leave blank to keep current)</span>}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="apple-input bg-[#f5f5f7] focus:bg-white text-sm"
                  placeholder="••••••••"
                  required={!editingUser}
                />
              </div>

              {/* Selects: Role and Status */}
              <div className="grid grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Access Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-[#f5f5f7] border border-[#e5e7eb] rounded-xl px-3 py-2 text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-brand-500 font-semibold"
                  >
                    <option value="user">User</option>
                    <option value="agent">Agent</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as UserStatus)}
                    className="w-full bg-[#f5f5f7] border border-[#e5e7eb] rounded-xl px-3 py-2 text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-brand-500 font-semibold"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-4 border-t border-slate-100 pt-5 flex justify-end gap-3 shrink-0">
                <button 
                  type="button" 
                  onClick={() => setModalOpen(false)} 
                  className="apple-btn-secondary py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="apple-btn-primary flex items-center gap-2 py-2"
                >
                  {submitLoading ? (
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  ) : (
                    <span>{editingUser ? 'Save Changes' : 'Create Account'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
