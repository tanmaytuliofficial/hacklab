import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatTime(timeString: string): string {
  return timeString;
}

export function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return formatDate(dateString);
  } catch {
    return dateString;
  }
}

export function generateMemberId(existingIdsOrCount: number | string[]): string {
  if (typeof existingIdsOrCount === 'number') {
    const nextNum = existingIdsOrCount + 1;
    return `HL-${String(nextNum).padStart(4, '0')}`;
  }
  const used = new Set<number>();
  for (const id of existingIdsOrCount) {
    const match = /^HL-(\d+)$/i.exec((id || '').trim());
    if (match) {
      used.add(parseInt(match[1], 10));
    }
  }
  let nextNum = 1;
  while (used.has(nextNum)) {
    nextNum += 1;
  }
  return `HL-${String(nextNum).padStart(4, '0')}`;
}

export function compareMemberId(a: string, b: string): number {
  const numA = /^HL-(\d+)$/i.exec((a || '').trim());
  const numB = /^HL-(\d+)$/i.exec((b || '').trim());
  if (numA && numB) {
    return parseInt(numA[1], 10) - parseInt(numB[1], 10);
  }
  if (numA) return -1;
  if (numB) return 1;
  return (a || '').localeCompare(b || '');
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
