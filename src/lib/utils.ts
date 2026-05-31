import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNpr(amount: number) {
  // Indian/Nepali grouping: e.g. 1,42,50,000
  const s = Math.round(amount).toString();
  if (s.length <= 3) return `Rs. ${s}`;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `Rs. ${grouped},${last3}`;
}
