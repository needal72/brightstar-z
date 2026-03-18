// Shared types for BrightStar Marine Engineering Sales Agent Dashboard

// NextAuth session user type extension
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string;
      role: string;
    };
  }

  interface User {
    id: string;
    role: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
  }
}

export interface Lead {
  id: string;
  companyName: string;
  contactName: string;
  email: string | null;
  phone: string | null;
  location: string;
  country: string;
  industryType: string;
  category: string;
  projectScale: string;
  score: number;
  painPoints: string | null;
  discoverySource: string;
  stage: string;
  notes: string | null;
  estimatedValue: number | null;
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
}

export interface Message {
  id: string;
  leadId: string;
  content: string;
  messageType: string;
  createdAt: string;
}

export interface DiscoveredLead {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  country: string;
  industryType: string;
  category: string;
  projectScale: string;
  discoverySource: string;
  estimatedValue: number;
  discoveredAt: string;
  sourceUrl?: string;
  snippet?: string;
}

export interface ScoringBreakdown {
  'Budget Score': number;
  'Timeline Score': number;
  'Project Size Score': number;
  'Industry Score': number;
  'Project Scale Score': number;
  'Pain Points Score': number;
  'Pain Points Identified': number;
}

export interface ScoringResult {
  lead: Lead;
  score: number;
  category: string;
  breakdown: ScoringBreakdown;
}

export interface ForecastData {
  stage: string;
  count: number;
  value: number;
  probability: number;
  weightedValue: number;
}

export interface DashboardMetrics {
  totalLeads: number;
  newLeads: number;
  qualified: number;
  proposalsSent: number;
  negotiation: number;
  won: number;
  lost: number;
  highValuePipeline: number;
  totalPipelineValue: number;
  conversionRate: string;
  forecastTotal: number;
}

// Enums for dropdowns
export const COUNTRIES = ['Bahrain', 'KSA', 'UAE', 'Oman', 'Qatar'] as const;
export type Country = typeof COUNTRIES[number];

export const INDUSTRY_TYPES = ['Developer', 'Port Authority', 'Marine Contractor', 'Private Owner'] as const;
export type IndustryType = typeof INDUSTRY_TYPES[number];

export const CATEGORIES = ['Private/Residential', 'Commercial Marina', 'Barge Service'] as const;
export type Category = typeof CATEGORIES[number];

export const PROJECT_SCALES = ['Small', 'Medium', 'Large'] as const;
export type ProjectScale = typeof PROJECT_SCALES[number];

export const DISCOVERY_SOURCES = ['LinkedIn', 'Google Maps', 'Construction News', 'Manual', 'Web Search'] as const;
export type DiscoverySource = typeof DISCOVERY_SOURCES[number];

export const STAGES = ['New Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'] as const;
export type Stage = typeof STAGES[number];

export const MESSAGE_TYPES = ['Initial Outreach', 'Follow-up', 'Proposal'] as const;
export type MessageType = typeof MESSAGE_TYPES[number];

export const BUDGET_LEVELS = ['Low', 'Medium', 'High', 'Very High'] as const;
export type BudgetLevel = typeof BUDGET_LEVELS[number];

export const TIMELINE_TYPES = ['Short-term', 'Medium-term', 'Long-term'] as const;
export type TimelineType = typeof TIMELINE_TYPES[number];

export const PAIN_POINTS = [
  'Rusting Docks',
  'Barnacle Issues',
  'Frequent Repairs',
  'Corrosion Problems',
  'High Maintenance Costs',
  'Safety Concerns',
  'Outdated Infrastructure',
  'Environmental Regulations',
] as const;
export type PainPoint = typeof PAIN_POINTS[number];

// Stage probabilities for forecasting
export const STAGE_PROBABILITIES: Record<string, number> = {
  'New Lead': 0.1,
  'Qualified': 0.25,
  'Proposal Sent': 0.5,
  'Negotiation': 0.75,
  'Won': 1.0,
  'Lost': 0,
};

// Helper functions
export function getScoreColor(score: number): string {
  if (score >= 70) return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30';
  if (score >= 40) return 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30';
  return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30';
}

export function getScoreCategory(score: number): string {
  if (score >= 70) return 'High-Value';
  if (score >= 40) return 'Medium';
  return 'Low';
}

export function formatCurrency(value: number | null): string {
  if (!value) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string): string {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStageColor(stage: string): string {
  const stageColors: Record<string, string> = {
    'New Lead': 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600',
    'Qualified': 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700',
    'Proposal Sent': 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700',
    'Negotiation': 'bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-700',
    'Won': 'bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700',
    'Lost': 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700',
  };
  return stageColors[stage] || stageColors['New Lead'];
}
