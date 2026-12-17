import type { ApplicationStatus, MessageStatus, OutreachChannel } from '../types/api';

const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; className: string }
> = {
  APPLIED: { label: 'Applied', className: 'badge badge-blue' },
  ASSESSMENT: { label: 'Assessment', className: 'badge badge-amber' },
  INTERVIEW: { label: 'Interview', className: 'badge badge-blue' },
  SELECTED: { label: 'Selected', className: 'badge badge-green' },
  REJECTED: { label: 'Rejected', className: 'badge badge-red' },
};

const MESSAGE_STATUS_META: Record<MessageStatus, { label: string; className: string }> = {
  SENT: { label: 'Sent', className: 'badge badge-blue' },
  REPLIED: { label: 'Replied', className: 'badge badge-green' },
  NO_REPLY: { label: 'No Reply', className: 'badge badge-gray' },
};

const CHANNEL_META: Record<OutreachChannel, { label: string; className: string }> = {
  EMAIL: { label: 'Email', className: 'badge badge-gray' },
  LINKEDIN: { label: 'LinkedIn', className: 'badge badge-blue' },
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const meta = APPLICATION_STATUS_META[status];
  return <span className={meta.className}>{meta.label}</span>;
}

export function MessageStatusBadge({ status }: { status: MessageStatus }) {
  const meta = MESSAGE_STATUS_META[status];
  return <span className={meta.className}>{meta.label}</span>;
}

export function ChannelBadge({ channel }: { channel: OutreachChannel }) {
  const meta = CHANNEL_META[channel];
  return <span className={meta.className}>{meta.label}</span>;
}
