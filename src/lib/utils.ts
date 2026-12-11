import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatMoney(minor: number, currency = "USD") { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(minor / 100); }
export function timeAgo(date: string | Date) { const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000); if (s < 60) return "just now"; if (s < 3600) return `${Math.floor(s / 60)}m ago`; if (s < 86400) return `${Math.floor(s / 3600)}h ago`; return `${Math.floor(s / 86400)}d ago`; }
