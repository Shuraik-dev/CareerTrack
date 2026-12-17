export type ApplicationStatus =
  | 'APPLIED'
  | 'ASSESSMENT'
  | 'INTERVIEW'
  | 'SELECTED'
  | 'REJECTED';

export type OutreachChannel = 'EMAIL' | 'LINKEDIN';

export type MessageStatus = 'SENT' | 'REPLIED' | 'NO_REPLY';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface JobApplication {
  id: number;
  companyName: string;
  jobPosition: string;
  jobLink: string | null;
  jobDescription: string | null;
  applicationDate: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplicationPayload {
  companyName: string;
  jobPosition: string;
  jobLink?: string;
  jobDescription?: string;
  applicationDate: string;
  status: ApplicationStatus;
}

export interface Contact {
  id: number;
  name: string;
  company: string;
  designation: string | null;
  contactDetails: string;
  channel: OutreachChannel;
  createdAt: string;
}

export interface ContactPayload {
  name: string;
  company: string;
  designation?: string;
  contactDetails: string;
  channel: OutreachChannel;
}

export interface OutreachMessage {
  id: number;
  contactId: number | null;
  recipientName: string;
  company: string;
  channel: OutreachChannel;
  messageDate: string;
  purpose: string;
  notes: string | null;
  status: MessageStatus;
  replyNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachMessagePayload {
  contactId?: number | null;
  recipientName: string;
  company: string;
  channel: OutreachChannel;
  messageDate: string;
  purpose: string;
  notes?: string;
  status: MessageStatus;
  replyNotes?: string;
}

export interface FollowUp {
  id: number;
  title: string;
  company: string | null;
  dueDate: string;
  notes: string | null;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface FollowUpPayload {
  title: string;
  company?: string;
  dueDate: string;
  notes?: string;
}

export interface DashboardSummary {
  totalApplications: number;
  interviews: number;
  rejections: number;
  messagesSent: number;
  repliesReceived: number;
  followUpsDueToday: number;
  overdueFollowUps: number;
  todayTasks: FollowUp[];
  overdueTasks: FollowUp[];
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string> | null;
}
