import type {
  ApiError,
  ApplicationStatus,
  AuthResponse,
  Contact,
  ContactPayload,
  DashboardSummary,
  FollowUp,
  FollowUpPayload,
  JobApplication,
  JobApplicationPayload,
  MessageStatus,
  OutreachChannel,
  OutreachMessage,
  OutreachMessagePayload,
  User,
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_STORAGE_KEY = 'careertrack_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiRequestError extends Error {
  status: number;
  fieldErrors?: Record<string, string> | null;

  constructor(message: string, status: number, fieldErrors?: Record<string, string> | null) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const err = data as ApiError | null;
    const message = err?.message || `Request failed with status ${response.status}`;
    throw new ApiRequestError(message, response.status, err?.fieldErrors);
  }

  return data as T;
}

function buildQuery(params: Record<string, string | undefined>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && value.trim() !== '') {
      searchParams.set(key, value.trim());
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ message: string }>('/auth/logout', {
      method: 'POST',
    }),

  me: () => request<User>('/auth/me'),
};

export const dashboardApi = {
  getSummary: () => request<DashboardSummary>('/dashboard'),
};

export const applicationsApi = {
  list: (filters?: { status?: ApplicationStatus | ''; search?: string }) =>
    request<JobApplication[]>(
      `/applications${buildQuery({
        status: filters?.status || undefined,
        search: filters?.search,
      })}`
    ),

  create: (payload: JobApplicationPayload) =>
    request<JobApplication>('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: JobApplicationPayload) =>
    request<JobApplication>(`/applications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: number, status: ApplicationStatus) =>
    request<JobApplication>(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  remove: (id: number) =>
    request<void>(`/applications/${id}`, {
      method: 'DELETE',
    }),
};

export const contactsApi = {
  list: (filters?: { channel?: OutreachChannel | ''; search?: string }) =>
    request<Contact[]>(
      `/contacts${buildQuery({
        channel: filters?.channel || undefined,
        search: filters?.search,
      })}`
    ),

  create: (payload: ContactPayload) =>
    request<Contact>('/contacts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: ContactPayload) =>
    request<Contact>(`/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    request<void>(`/contacts/${id}`, {
      method: 'DELETE',
    }),
};

export const messagesApi = {
  list: (filters?: {
    status?: MessageStatus | '';
    channel?: OutreachChannel | '';
    search?: string;
  }) =>
    request<OutreachMessage[]>(
      `/messages${buildQuery({
        status: filters?.status || undefined,
        channel: filters?.channel || undefined,
        search: filters?.search,
      })}`
    ),

  create: (payload: OutreachMessagePayload) =>
    request<OutreachMessage>('/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: OutreachMessagePayload) =>
    request<OutreachMessage>(`/messages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    request<void>(`/messages/${id}`, {
      method: 'DELETE',
    }),
};

export const followUpsApi = {
  list: () => request<FollowUp[]>('/followups'),

  create: (payload: FollowUpPayload) =>
    request<FollowUp>('/followups', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: FollowUpPayload) =>
    request<FollowUp>(`/followups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleComplete: (id: number) =>
    request<FollowUp>(`/followups/${id}/toggle`, {
      method: 'PATCH',
    }),

  remove: (id: number) =>
    request<void>(`/followups/${id}`, {
      method: 'DELETE',
    }),
};
