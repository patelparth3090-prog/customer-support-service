export type UserRole = 'admin' | 'agent' | 'user';
export type UserStatus = 'active' | 'inactive';
export type TicketStatus = 'open' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}

export interface Department {
  id: number;
  name: string;
}

export interface Attachment {
  id: number;
  ticket_id: string;
  file_name: string;
  file_path: string;
  uploaded_by: number;
  created_at: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  department_id: number;
  created_by: number;
  assigned_to: number | null;
  created_at: string;
  updated_at: string;
  department_name: string;
  creator_name: string;
  creator_email: string;
  assignee_name: string | null;
  assignee_email: string | null;
  comment_count: number;
  attachments?: Attachment[];
}

export interface Comment {
  id: number;
  ticket_id: string;
  user_id: number;
  comment_text: string;
  is_internal: boolean;
  created_at: string;
  full_name: string;
  email: string;
  role: UserRole;
}

export interface DashboardStats {
  total: number;
  open: number;
  critical: number;
  closed: number;
}
