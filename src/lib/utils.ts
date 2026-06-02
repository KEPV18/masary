// Auto-categorize expense based on note text
import { CATEGORIES } from './categories';

export function categorize(note: string): string {
  const lower = note.toLowerCase();
  const entries = Object.entries(CATEGORIES);
  
  // Score each category by keyword matches
  let best = 'other';
  let bestScore = 0;
  
  for (const [key, cat] of entries) {
    if (key === 'other') continue;
    let score = 0;
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = key;
    }
  }
  
  return best;
}

// Format EGP amount
export function fmt(n: number): string {
  return n.toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// Get current month in YYYY-MM format
export function currentMonth(): string {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

// Arabic date
export function arDate(d: string): string {
  const date = new Date(d);
  return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
}

// Days in current month
export function daysInMonth(): number {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

// Days left in month from day 27
export function daysLeft(): number {
  const d = new Date();
  const total = daysInMonth();
  const day = d.getDate();
  return day >= 27 ? total - day + 27 : 27 - day + total;
}