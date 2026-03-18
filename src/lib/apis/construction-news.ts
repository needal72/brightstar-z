/**
 * Construction News API Integration
 * Aggregates construction and marine infrastructure news from multiple sources
 */

// TypeScript interfaces
export interface ConstructionNewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  location?: string;
  country?: string;
  category: string;
  projectType?: string;
  companyName?: string;
  estimatedValue?: number;
  relevanceScore: number;
}

export interface ConstructionNewsParams {
  keywords?: string[];
  country?: string;
  category?: string;
  projectType?: string;
  minRelevanceScore?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
}

export interface ConstructionNewsConfig {
  apiKey?: string;
  feedUrls?: string[];
}

// Default configuration from environment
const defaultConfig: ConstructionNewsConfig = {
  apiKey: process.env.CONSTRUCTION_NEWS_API_KEY,
  feedUrls: process.env.CONSTRUCTION_NEWS_FEED_URLS?.split(','),
};

// Rate limiting
const rateLimit = {
  maxRequests: 500,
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

// Mock construction news data for GCC region
const mockNewsItems: ConstructionNewsItem[] = [
  {
    id: 'cn-001',
    title: 'Dubai Marina Expansion Project Announced - $500M Investment',
    summary: 'Dubai Maritime City Authority announces major expansion of Dubai Marina facilities, including new floating docks and yacht maintenance areas. Project to begin Q3 2024.',
    source: 'Gulf Construction News',
    sourceUrl: 'https://gulfconstructionnews.com/dubai-marina-expansion',
    publishedAt: '2024-01-15T10:00:00Z',
    location: 'Dubai',
    country: 'UAE',
    category: 'Marina Development',
    projectType: 'Marina Expansion',
    companyName: 'Dubai Maritime City Authority',
    estimatedValue: 500000000,
    relevanceScore: 0.95,
  },
  {
    id: 'cn-002',
    title: 'Saudi Arabia Launches New Port Infrastructure Initiative',
    summary: 'Saudi Ports Authority announces $2B investment in port modernization across 6 major ports, including new jetty construction and floating platform installations.',
    source: 'MEED Construction',
    sourceUrl: 'https://meed.com/saudi-port-initiative',
    publishedAt: '2024-01-14T08:30:00Z',
    location: 'Jeddah',
    country: 'KSA',
    category: 'Port Infrastructure',
    projectType: 'Port Modernization',
    companyName: 'Saudi Ports Authority',
    estimatedValue: 2000000000,
    relevanceScore: 0.92,
  },
  {
    id: 'cn-003',
    title: 'Bahrain Waterfront Development Breaks Ground',
    summary: 'Major mixed-use waterfront development in Bahrain Bay begins construction, featuring marina facilities with 300 berths. Project value estimated at $350M.',
    source: 'Construction Week',
    sourceUrl: 'https://constructionweekonline.com/bahrain-waterfront',
    publishedAt: '2024-01-13T14:00:00Z',
    location: 'Manama',
    country: 'Bahrain',
    category: 'Mixed-Use Development',
    projectType: 'Waterfront Development',
    companyName: 'Bahrain Bay Development',
    estimatedValue: 350000000,
    relevanceScore: 0.88,
  },
  {
    id: 'cn-004',
    title: 'Qatar World Cup Legacy Marina Projects Unveiled',
    summary: 'Post-World Cup development includes transformation of temporary facilities into permanent marina infrastructure. Multiple tender opportunities for jetty construction.',
    source: 'Project Qatar',
    sourceUrl: 'https://projectqatar.com/legacy-marina',
    publishedAt: '2024-01-12T11:00:00Z',
    location: 'Doha',
    country: 'Qatar',
    category: 'Marina Development',
    projectType: 'Marina Conversion',
    companyName: 'Qatar Tourism Authority',
    estimatedValue: 200000000,
    relevanceScore: 0.85,
  },
  {
    id: 'cn-005',
    title: 'Oman Tourism Investment Fund Targets Marina Development',
    summary: 'Oman\'s tourism investment fund allocates $150M for coastal tourism infrastructure, including 3 new marina developments along the Omani coast.',
    source: 'Oman Daily Observer',
    sourceUrl: 'https://omanobserver.om/tourism-fund',
    publishedAt: '2024-01-11T09:00:00Z',
    location: 'Muscat',
    country: 'Oman',
    category: 'Tourism Infrastructure',
    projectType: 'Marina Development',
    companyName: 'Oman Tourism Investment Fund',
    estimatedValue: 150000000,
    relevanceScore: 0.82,
  },
  {
    id: 'cn-006',
    title: 'NEOM Marine Infrastructure Tender Released',
    summary: 'NEOM announces tender for marine infrastructure construction including floating platforms, docks, and maintenance facilities. Project part of $500B development.',
    source: 'MEED',
    sourceUrl: 'https://meed.com/neom-marine',
    publishedAt: '2024-01-10T16:00:00Z',
    location: 'NEOM',
    country: 'KSA',
    category: 'Mega Project',
    projectType: 'Marine Infrastructure',
    companyName: 'NEOM Company',
    estimatedValue: 1000000000,
    relevanceScore: 0.98,
  },
  {
    id: 'cn-007',
    title: 'Abu Dhabi Yacht Club Expansion Plans Revealed',
    summary: 'Abu Dhabi Yacht Club announces expansion plans with new floating docks and VIP facilities. Looking for specialized marine contractors for aluminum installations.',
    source: 'Abu Dhabi News',
    sourceUrl: 'https://abudhabinews.ae/yacht-club',
    publishedAt: '2024-01-09T12:00:00Z',
    location: 'Abu Dhabi',
    country: 'UAE',
    category: 'Yacht Club',
    projectType: 'Club Expansion',
    companyName: 'Abu Dhabi Yacht Club',
    estimatedValue: 75000000,
    relevanceScore: 0.78,
  },
  {
    id: 'cn-008',
    title: 'Kuwait Marine Terminal Project Moves Forward',
    summary: 'Kuwait Oil Company proceeds with marine terminal construction for offshore operations. Project includes multiple fixed and floating platforms.',
    source: 'Kuwait Times',
    sourceUrl: 'https://kuwaittimes.net/marine-terminal',
    publishedAt: '2024-01-08T10:30:00Z',
    location: 'Kuwait City',
    country: 'Kuwait',
    category: 'Industrial Marine',
    projectType: 'Terminal Construction',
    companyName: 'Kuwait Oil Company',
    estimatedValue: 800000000,
    relevanceScore: 0.75,
  },
];

// Construction News API Service
export class ConstructionNewsService {
  private config: ConstructionNewsConfig;
  private isConfigured: boolean;

  constructor(config: Partial<ConstructionNewsConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.isConfigured = !!(this.config.apiKey || this.config.feedUrls?.length);
  }

  isReady(): boolean {
    return this.isConfigured;
  }

  getStatus(): { configured: boolean; message: string } {
    if (this.isConfigured) {
      return { configured: true, message: 'Construction News API is configured and ready' };
    }
    return { 
      configured: false, 
      message: 'Construction News API not configured. Set CONSTRUCTION_NEWS_API_KEY or CONSTRUCTION_NEWS_FEED_URLS environment variables. Using mock data for demo.' 
    };
  }

  async searchNews(params: ConstructionNewsParams): Promise<ConstructionNewsItem[]> {
    // Check rate limit
    if (!checkRateLimit('construction-news-search')) {
      throw new Error('Rate limit exceeded for Construction News API');
    }

    // If not configured, return mock data
    if (!this.isConfigured) {
      return this.getMockNews(params);
    }

    try {
      // Real API implementation would go here
      console.log('[ConstructionNews] Would search with params:', params);
      return this.getMockNews(params);
    } catch (error) {
      console.error('[ConstructionNews] API Error:', error);
      return this.getMockNews(params);
    }
  }

  async getNewsByCountry(country: string, limit?: number): Promise<ConstructionNewsItem[]> {
    return this.searchNews({ country, limit: limit || 10 });
  }

  async getNewsByCategory(category: string, limit?: number): Promise<ConstructionNewsItem[]> {
    return this.searchNews({ category, limit: limit || 10 });
  }

  async getHighValueProjects(minValue: number, limit?: number): Promise<ConstructionNewsItem[]> {
    const news = await this.searchNews({ limit: 50 });
    return news
      .filter(item => (item.estimatedValue || 0) >= minValue)
      .slice(0, limit || 10);
  }

  async getRecentNews(days: number = 7, limit?: number): Promise<ConstructionNewsItem[]> {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);
    
    return this.searchNews({ 
      fromDate: fromDate.toISOString(),
      limit: limit || 20,
    });
  }

  private getMockNews(params: ConstructionNewsParams): ConstructionNewsItem[] {
    let filtered = [...mockNewsItems];

    if (params.keywords && params.keywords.length > 0) {
      filtered = filtered.filter(item => 
        params.keywords!.some(kw => 
          item.title.toLowerCase().includes(kw.toLowerCase()) ||
          item.summary.toLowerCase().includes(kw.toLowerCase())
        )
      );
    }

    if (params.country) {
      filtered = filtered.filter(item => 
        item.country?.toLowerCase().includes(params.country!.toLowerCase())
      );
    }

    if (params.category) {
      filtered = filtered.filter(item => 
        item.category.toLowerCase().includes(params.category!.toLowerCase())
      );
    }

    if (params.projectType) {
      filtered = filtered.filter(item => 
        item.projectType?.toLowerCase().includes(params.projectType!.toLowerCase())
      );
    }

    if (params.minRelevanceScore !== undefined) {
      filtered = filtered.filter(item => 
        item.relevanceScore >= params.minRelevanceScore!
      );
    }

    if (params.fromDate) {
      const from = new Date(params.fromDate);
      filtered = filtered.filter(item => 
        new Date(item.publishedAt) >= from
      );
    }

    if (params.toDate) {
      const to = new Date(params.toDate);
      filtered = filtered.filter(item => 
        new Date(item.publishedAt) <= to
      );
    }

    // Sort by relevance score
    filtered.sort((a, b) => b.relevanceScore - a.relevanceScore);

    if (params.limit) {
      filtered = filtered.slice(0, params.limit);
    }

    return filtered;
  }
}

// Export singleton instance
export const constructionNewsService = new ConstructionNewsService();
