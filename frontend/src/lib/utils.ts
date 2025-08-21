import { type ClassValue, clsx } from 'clsx';
import { format, formatDistance, parseISO } from 'date-fns';
import { VisitStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date, formatString: string = 'PPp') {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatString);
}

export function formatDateDistance(date: string | Date) {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDistance(dateObj, new Date(), { addSuffix: true });
}

export function formatCurrency(amount: number | string) {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
}

export function getVisitStatusColor(status: VisitStatus) {
  switch (status) {
    case VisitStatus.SCHEDULED:
      return 'badge-scheduled';
    case VisitStatus.IN_PROGRESS:
      return 'badge-in-progress';
    case VisitStatus.COMPLETED:
      return 'badge-completed';
    case VisitStatus.CANCELLED:
      return 'badge-cancelled';
    default:
      return 'badge-scheduled';
  }
}

export function getVisitStatusText(status: VisitStatus) {
  switch (status) {
    case VisitStatus.SCHEDULED:
      return 'Scheduled';
    case VisitStatus.IN_PROGRESS:
      return 'In Progress';
    case VisitStatus.COMPLETED:
      return 'Completed';
    case VisitStatus.CANCELLED:
      return 'Cancelled';
    default:
      return status;
  }
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: any;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function generateTimeSlots(start: number = 9, end: number = 17) {
  const slots: string[] = [];
  for (let hour = start; hour < end; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
    slots.push(`${hour.toString().padStart(2, '0')}:30`);
  }
  return slots;
}

export function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

export function combineDateTime(date: string, time: string) {
  console.log('Combining date and time:', { date, time });
  const combined = `${date}T${time}:00`;
  const result = new Date(combined).toISOString();
  console.log('Combined result:', result);
  return result;
}