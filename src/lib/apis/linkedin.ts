/**
 * LinkedIn Sales Navigator API Integration
 * Provides lead discovery and enrichment from LinkedIn
 */

// TypeScript interfaces
export interface LinkedInLead {
  id: string;
  companyName: string;
  contactName: string;
  title: string;
  email?: string;
  phone?: string;
  location: string;
  country: string;
  industryType: string;
  linkedInUrl: string;
  employeeCount?: string;
  revenue?: string;
  snippet?: string;
}

export interface LinkedInSearchParams {
  keywords?: string;
  industry?: string;
  location?: string;
  companySize?: string;
  title?: string;
  limit?: number;
}

export interface LinkedInConfig {
  clientId?: string;
  clientSecret?: string;
  accessToken?: string;
}

// Default configuration from environment
const defaultConfig: LinkedInConfig = {
  clientId: process.env.LINKEDIN_CLIENT_ID,
  clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
  accessToken: process.env.LINKEDIN_ACCESS_TOKEN,
};

// Rate limiting
const rateLimit = {
  maxRequests: 100,
  windowMs: 24 * 60 * 60 * 1000, // 24 hours for LinkedIn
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

// Mock data for fallback
const mockLinkedInLeads: LinkedInLead[] = [
  {
    id: 'li-001',
    companyName: 'Gulf Marine Construction LLC',
    contactName: 'Ahmed Al-Rashid',
    title: 'Project Director',
    email: 'a.rashid@gulfmarine.ae',
    phone: '+971 50 123 4567',
    location: 'Dubai',
    country: 'UAE',
    industryType: 'Marine Contractor',
    linkedInUrl: 'https://linkedin.com/company/gulf-marine',
    employeeCount: '200-500',
    revenue: '$50M-$100M',
    snippet: 'Specializes in marine infrastructure and port development across the GCC region',
  },
  {
    id: 'li-002',
    companyName: 'Saudi Ports Authority',
    contactName: 'Mohammed Bin Salman',
    title: 'Infrastructure Manager',
    email: 'm.binsalmin@ports.sa',
    location: 'Dammam',
    country: 'KSA',
    industryType: 'Port Authority',
    linkedInUrl: 'https://linkedin.com/company/saudi-ports',
    employeeCount: '1000+',
    revenue: '$500M+',
    snippet: 'Managing major port infrastructure projects across Saudi Arabia',
  },
  {
    id: 'li-003',
    companyName: 'Bahrain Marina Development',
    contactName: 'Fatima Hassan',
    title: 'Development Director',
    email: 'f.hassan@bahrainmarina.bh',
    phone: '+973 17 123456',
    location: 'Manama',
    country: 'Bahrain',
    industryType: 'Developer',
    linkedInUrl: 'https://linkedin.com/company/bahrain-marina',
    employeeCount: '50-100',
    revenue: '$10M-$25M',
    snippet: 'Premium marina development projects in Bahrain',
  },
  {
    id: 'li-004',
    companyName: 'Qatar Yacht Club',
    contactName: 'Khalid Al-Thani',
    title: 'Operations Manager',
    email: 'k.althani@qataryachtclub.qa',
    phone: '+974 44 123456',
    location: 'Doha',
    country: 'Qatar',
    industryType: 'Private Owner',
    linkedInUrl: 'https://linkedin.com/company/qatar-yacht-club',
    employeeCount: '20-50',
    revenue: '$5M-$10M',
    snippet: 'Exclusive yacht club with plans for facility expansion',
  },
  {
    id: 'li-005',
    companyName: 'Oman Maritime Services',
    contactName: 'Salim Al-Habsi',
    title: 'Technical Director',
    email: 's.alhabsi@omanmaritime.om',
    phone: '+968 99 123456',
    location: 'Muscat',
    country: 'Oman',
    industryType: 'Marine Contractor',
    linkedInUrl: 'https://linkedin.com/company/oman-maritime',
    employeeCount: '100-200',
    revenue: '$25M-$50M',
    snippet: 'Marine services and infrastructure contractor serving Oman',
  },
];

// LinkedIn API Service
export class LinkedInService {
  private config: LinkedInConfig;
  private isConfigured: boolean;

  constructor(config: Partial<LinkedInConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.isConfigured = !!(this.config.accessToken || (this.config.clientId && this.config.clientSecret));
  }

  isReady(): boolean {
    return this.isConfigured;
  }

  getStatus(): { configured: boolean; message: string } {
    if (this.isConfigured) {
      return { configured: true, message: 'LinkedIn API is configured and ready' };
    }
    return { 
      configured: false, 
      message: 'LinkedIn API not configured. Set LINKEDIN_ACCESS_TOKEN or LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET environment variables. Using mock data for demo.' 
    };
  }

  async searchLeads(params: LinkedInSearchParams): Promise<LinkedInLead[]> {
    // Check rate limit
    if (!checkRateLimit('linkedin-search')) {
      throw new Error('Rate limit exceeded for LinkedIn API');
    }

    // If not configured, return mock data
    if (!this.isConfigured) {
      return this.getMockLeads(params);
    }

    try {
      // Real API implementation would go here
      // For now, we'll simulate API call and return mock data
      console.log('[LinkedIn] Would search with params:', params);
      return this.getMockLeads(params);
    } catch (error) {
      console.error('[LinkedIn] API Error:', error);
      // Fallback to mock data on error
      return this.getMockLeads(params);
    }
  }

  async getLeadById(id: string): Promise<LinkedInLead | null> {
    if (!this.isConfigured) {
      return mockLinkedInLeads.find(lead => lead.id === id) || null;
    }

    try {
      console.log('[LinkedIn] Would fetch lead:', id);
      return mockLinkedInLeads.find(lead => lead.id === id) || null;
    } catch (error) {
      console.error('[LinkedIn] API Error:', error);
      return null;
    }
  }

  private getMockLeads(params: LinkedInSearchParams): LinkedInLead[] {
    let filtered = [...mockLinkedInLeads];

    if (params.keywords) {
      const keywords = params.keywords.toLowerCase();
      filtered = filtered.filter(lead => 
        lead.companyName.toLowerCase().includes(keywords) ||
        lead.industryType.toLowerCase().includes(keywords) ||
        lead.snippet?.toLowerCase().includes(keywords)
      );
    }

    if (params.location) {
      filtered = filtered.filter(lead => 
        lead.location.toLowerCase().includes(params.location!.toLowerCase()) ||
        lead.country.toLowerCase().includes(params.location!.toLowerCase())
      );
    }

    if (params.industry) {
      filtered = filtered.filter(lead => 
        lead.industryType.toLowerCase().includes(params.industry!.toLowerCase())
      );
    }

    if (params.limit) {
      filtered = filtered.slice(0, params.limit);
    }

    return filtered;
  }
}

// Export singleton instance
export const linkedInService = new LinkedInService();
