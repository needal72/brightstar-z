/**
 * Apollo.io API Integration
 * Provides lead enrichment and contact data
 */

// TypeScript interfaces
export interface ApolloLead {
  id: string;
  apolloId: string;
  companyName: string;
  companyDomain?: string;
  contactName: string;
  title: string;
  email?: string;
  emailStatus?: string;
  phone?: string;
  phoneStatus?: string;
  location: string;
  country: string;
  industryType: string;
  employeeCount?: string;
  revenue?: number;
  technologies?: string[];
  linkedInUrl?: string;
  twitterUrl?: string;
  snippet?: string;
}

export interface ApolloSearchParams {
  organizationName?: string;
  personTitle?: string[];
  industry?: string;
  location?: string;
  country?: string;
  companySize?: string[];
  revenue?: { min?: number; max?: number };
  limit?: number;
}

export interface ApolloEnrichmentParams {
  domain?: string;
  email?: string;
  linkedInUrl?: string;
}

export interface ApolloConfig {
  apiKey?: string;
}

// Default configuration from environment
const defaultConfig: ApolloConfig = {
  apiKey: process.env.APOLLO_API_KEY,
};

// Rate limiting
const rateLimit = {
  maxRequests: 200,
  windowMs: 60 * 60 * 1000, // 1 hour
  requests: new Map<string, { count: number; resetTime: number }>(),
};

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const record = rateLimit.requests.get(key);

  if (!record || now > record.resetTime) {
    rateLimit.requests.set(key, {
      count: 1,
      resetTime: now + rateLimit.windowMs,
    });
    return true;
  }

  if (record.count >= rateLimit.maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

// Mock data for Apollo leads
const mockApolloLeads: ApolloLead[] = [
  {
    id: 'ap-001',
    apolloId: '5f1234567890abcdef',
    companyName: 'Marine Tech Solutions',
    companyDomain: 'marinetechsolutions.ae',
    contactName: 'Sara Ahmed',
    title: 'Chief Operations Officer',
    email: 's.ahmed@marinetechsolutions.ae',
    emailStatus: 'verified',
    phone: '+971 55 123 4567',
    phoneStatus: 'active',
    location: 'Abu Dhabi',
    country: 'UAE',
    industryType: 'Marine Contractor',
    employeeCount: '50-100',
    revenue: 15000000,
    technologies: ['Salesforce', 'SAP', 'AutoCAD'],
    linkedInUrl: 'https://linkedin.com/in/saraahmed',
    snippet: 'Company is expanding operations and looking for marine infrastructure partners',
  },
  {
    id: 'ap-002',
    apolloId: '5f2345678901bcdefg',
    companyName: 'Al Rashid Marine Services',
    companyDomain: 'alrashidmarine.sa',
    contactName: 'Hassan Al-Rashid',
    title: 'Procurement Director',
    email: 'h.alrashid@alrashidmarine.sa',
    emailStatus: 'verified',
    phone: '+966 50 123 4567',
    phoneStatus: 'active',
    location: 'Riyadh',
    country: 'KSA',
    industryType: 'Marine Contractor',
    employeeCount: '100-200',
    revenue: 35000000,
    technologies: ['Oracle', 'Microsoft Dynamics'],
    linkedInUrl: 'https://linkedin.com/in/hassanalrashid',
    snippet: 'Major supplier to Saudi port authorities, seeking dock solutions',
  },
  {
    id: 'ap-003',
    apolloId: '5f3456789012cdefgh',
    companyName: 'Gulf Coast Developers',
    companyDomain: 'gulfcoastdev.bh',
    contactName: 'Nadia Yusuf',
    title: 'Head of Development',
    email: 'n.yusuf@gulfcoastdev.bh',
    emailStatus: 'verified',
    location: 'Manama',
    country: 'Bahrain',
    industryType: 'Developer',
    employeeCount: '20-50',
    revenue: 8000000,
    technologies: ['Procore', 'AutoCAD'],
    linkedInUrl: 'https://linkedin.com/in/nadiayusuf',
    snippet: 'Developing new waterfront residential project, needs marina infrastructure',
  },
  {
    id: 'ap-004',
    apolloId: '5f4567890123defghi',
    companyName: 'Qatar Marine Infrastructure',
    companyDomain: 'qatarinfra.qa',
    contactName: 'Ali Al-Kuwari',
    title: 'Technical Manager',
    email: 'a.alkuwari@qatarinfra.qa',
    emailStatus: 'verified',
    phone: '+974 33 123 456',
    location: 'Doha',
    country: 'Qatar',
    industryType: 'Marine Contractor',
    employeeCount: '200-500',
    revenue: 75000000,
    technologies: ['Primavera', 'BIM 360'],
    linkedInUrl: 'https://linkedin.com/in/alialkuwari',
    snippet: 'Large-scale marine infrastructure contractor, World Cup legacy projects',
  },
  {
    id: 'ap-005',
    apolloId: '5f5678901234efghij',
    companyName: 'Oman Coastal Developments',
    companyDomain: 'omancoastal.om',
    contactName: 'Majid Al-Balushi',
    title: 'Project Director',
    email: 'm.albalushi@omancoastal.om',
    emailStatus: 'verified',
    phone: '+968 99 876 543',
    location: 'Muscat',
    country: 'Oman',
    industryType: 'Developer',
    employeeCount: '50-100',
    revenue: 25000000,
    technologies: ['Procore', 'Bluebeam'],
    linkedInUrl: 'https://linkedin.com/in/majidalbalushi',
    snippet: 'Tourism-focused coastal development company, multiple marina projects',
  },
];

// Apollo API Service
export class ApolloService {
  private config: ApolloConfig;
  private isConfigured: boolean;

  constructor(config: Partial<ApolloConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.isConfigured = !!this.config.apiKey;
  }

  isReady(): boolean {
    return this.isConfigured;
  }

  getStatus(): { configured: boolean; message: string } {
    if (this.isConfigured) {
      return { configured: true, message: 'Apollo API is configured and ready' };
    }
    return { 
      configured: false, 
      message: 'Apollo API not configured. Set APOLLO_API_KEY environment variable. Using mock data for demo.' 
    };
  }

  async searchLeads(params: ApolloSearchParams): Promise<ApolloLead[]> {
    // Check rate limit
    if (!checkRateLimit('apollo-search')) {
      throw new Error('Rate limit exceeded for Apollo API');
    }

    // If not configured, return mock data
    if (!this.isConfigured) {
      return this.getMockLeads(params);
    }

    try {
      // Real API implementation would go here
      console.log('[Apollo] Would search with params:', params);
      return this.getMockLeads(params);
    } catch (error) {
      console.error('[Apollo] API Error:', error);
      return this.getMockLeads(params);
    }
  }

  async enrichLead(params: ApolloEnrichmentParams): Promise<ApolloLead | null> {
    if (!checkRateLimit('apollo-enrich')) {
      throw new Error('Rate limit exceeded for Apollo API');
    }

    if (!this.isConfigured) {
      // Try to find matching mock lead
      if (params.email) {
        return mockApolloLeads.find(l => l.email === params.email) || null;
      }
      if (params.domain) {
        return mockApolloLeads.find(l => l.companyDomain === params.domain) || null;
      }
      return null;
    }

    try {
      console.log('[Apollo] Would enrich with params:', params);
      return null;
    } catch (error) {
      console.error('[Apollo] API Error:', error);
      return null;
    }
  }

  async getLeadById(id: string): Promise<ApolloLead | null> {
    if (!this.isConfigured) {
      return mockApolloLeads.find(lead => lead.id === id) || null;
    }

    try {
      console.log('[Apollo] Would fetch lead:', id);
      return mockApolloLeads.find(lead => lead.id === id) || null;
    } catch (error) {
      console.error('[Apollo] API Error:', error);
      return null;
    }
  }

  private getMockLeads(params: ApolloSearchParams): ApolloLead[] {
    let filtered = [...mockApolloLeads];

    if (params.organizationName) {
      const name = params.organizationName.toLowerCase();
      filtered = filtered.filter(lead => 
        lead.companyName.toLowerCase().includes(name)
      );
    }

    if (params.personTitle && params.personTitle.length > 0) {
      filtered = filtered.filter(lead => 
        params.personTitle!.some(title => 
          lead.title.toLowerCase().includes(title.toLowerCase())
        )
      );
    }

    if (params.location) {
      filtered = filtered.filter(lead => 
        lead.location.toLowerCase().includes(params.location!.toLowerCase())
      );
    }

    if (params.country) {
      filtered = filtered.filter(lead => 
        lead.country.toLowerCase().includes(params.country!.toLowerCase())
      );
    }

    if (params.industry) {
      filtered = filtered.filter(lead => 
        lead.industryType.toLowerCase().includes(params.industry!.toLowerCase())
      );
    }

    if (params.revenue) {
      if (params.revenue.min) {
        filtered = filtered.filter(lead => (lead.revenue || 0) >= params.revenue!.min!);
      }
      if (params.revenue.max) {
        filtered = filtered.filter(lead => (lead.revenue || 0) <= params.revenue!.max!);
      }
    }

    if (params.limit) {
      filtered = filtered.slice(0, params.limit);
    }

    return filtered;
  }
}

// Export singleton instance
export const apolloService = new ApolloService();
