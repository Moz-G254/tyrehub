import type { OrderStatus } from './types';
import { ORDER_STATUSES } from './types';

const STATUS_STYLES: Record<string, string> = {
  'Pending Confirmation': 'bg-charcoal-100 text-charcoal-700',
  'Availability Confirmed': 'bg-blue-100 text-blue-700',
  'Awaiting Customer Payment': 'bg-amber-100 text-amber-700',
  'Payment Received': 'bg-emerald-100 text-emerald-700',
  Processing: 'bg-indigo-100 text-indigo-700',
  Dispatched: 'bg-cyan-100 text-cyan-700',
  Completed: 'bg-emerald-600 text-white',
  Cancelled: 'bg-brand-100 text-brand-700',
};

export function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_STYLES[status] ?? 'bg-charcoal-100 text-charcoal-700';
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatAud(value: number | string | null | undefined): string {
  const n = typeof value === 'string' ? parseFloat(value) : (value ?? 0);
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(n) ? n : 0);
}
