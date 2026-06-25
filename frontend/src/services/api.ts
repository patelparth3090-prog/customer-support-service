import { User, Ticket, Comment, Department } from '../types';

const BASE_URL = 'http://localhost:5001/api';

const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('token');
  
  const headers: Record<string, string> = {};
  
  // Conditionally assign Authorization header
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Conditionally assign Content-Type (FormData handles its own boundaries)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API error: ${response.status}`);
  }

  return response.json();
};

export const api = {
  // Authentication
  auth: {
    login: (credentials: any) => 
      apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      }),
    register: (userData: any) => 
      apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      }),
    forgotPassword: (resetData: any) => 
      apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(resetData)
      }),
    me: () => apiFetch('/auth/me')
  },

  // Tickets
  tickets: {
    list: (filters: { status?: string; priority?: string; department_id?: string; search?: string } = {}) => {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.department_id) params.append('department_id', filters.department_id);
      if (filters.search) params.append('search', filters.search);
      
      return apiFetch(`/tickets?${params.toString()}`);
    },
    getById: (id: string): Promise<Ticket> => apiFetch(`/tickets/${id}`),
    create: (formData: FormData) => 
      apiFetch('/tickets', {
        method: 'POST',
        body: formData
      }),
    update: (id: string, ticketData: any) => 
      apiFetch(`/tickets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(ticketData)
      }),
    delete: (id: string) => 
      apiFetch(`/tickets/${id}`, {
        method: 'DELETE'
      })
  },

  // Comments
  comments: {
    list: (ticketId: string): Promise<Comment[]> => apiFetch(`/comments/${ticketId}`),
    create: (commentData: { ticket_id: string; comment_text: string; is_internal: boolean }) => 
      apiFetch('/comments', {
        method: 'POST',
        body: JSON.stringify(commentData)
      })
  },

  // Users (Admin Only)
  users: {
    list: (): Promise<User[]> => apiFetch('/users'),
    create: (userData: any) => 
      apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify(userData)
      }),
    update: (id: number, userData: any) => 
      apiFetch(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(userData)
      }),
    delete: (id: number) => 
      apiFetch(`/users/${id}`, {
        method: 'DELETE'
      })
  },

  // Departments
  departments: {
    list: (): Promise<Department[]> => apiFetch('/departments')
  }
};
