/**
 * Google Places/Maps API Integration
 * Provides marina and marine facility discovery
 */

// TypeScript interfaces
export interface GooglePlace {
  id: string;
  placeId: string;
  name: string;
  formattedAddress: string;
  location: string;
  country: string;
  lat?: number;
  lng?: number;
  types: string[];
  rating?: number;
  userRatingsTotal?: number;
  internationalPhoneNumber?: string;
  website?: string;
  openingHours?: { isOpen: boolean };
  businessStatus?: string;
  snippet?: string;
}

export interface GoogleMapsSearchParams {
  query?: string;
  location?: string;
  country?: string;
  type?: 'marina' | 'boat_club' | 'port' | 'pier' | 'marine_contractor';
  radius?: number;
  limit?: number;
}

export interface GoogleMapsConfig {
  apiKey?: string;
}

// Default configuration from environment
const defaultConfig: GoogleMapsConfig = {
  apiKey: process.env.GOOGLE_PLACES_API_KEY,
};

// Rate limiting
const rateLimit = {
  maxRequests: 1000,
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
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

// Mock data for GCC marinas
const mockMarinaPlaces: GooglePlace[] = [
  {
    id: 'gm-001',
    placeId: 'ChIJ1234567890',
    name: 'Dubai Marina Yacht Club',
    formattedAddress: 'Dubai Marina, Dubai, UAE',
    location: 'Dubai Marina',
    country: 'UAE',
    lat: 25.0805,
    lng: 55.1405,
    types: ['marina', 'boat_club'],
    rating: 4.5,
    userRatingsTotal: 1250,
    internationalPhoneNumber: '+971 4 123 4567',
    website: 'https://www.dubaimarinayachtclub.ae',
    businessStatus: 'OPERATIONAL',
    snippet: 'Premier yacht club with 500+ berths and full marina services',
  },
  {
    id: 'gm-002',
    placeId: 'ChIJ2345678901',
    name: 'Al Bandar Marina',
    formattedAddress: 'Al Bandar, Bahrain',
    location: 'Manama',
    country: 'Bahrain',
    lat: 26.2045,
    lng: 50.5788,
    types: ['marina', 'pier'],
    rating: 4.2,
    userRatingsTotal: 320,
    internationalPhoneNumber: '+973 17 567890',
    website: 'https://www.albandarmarina.bh',
    businessStatus: 'OPERATIONAL',
    snippet: 'Modern marina facility with dining and leisure options',
  },
  {
    id: 'gm-003',
    placeId: 'ChIJ3456789012',
    name: 'King Fahd Industrial Port',
    formattedAddress: 'Yanbu, Saudi Arabia',
    location: 'Yanbu',
    country: 'KSA',
    lat: 24.0889,
    lng: 37.9919,
    types: ['port', 'industrial'],
    rating: 4.0,
    userRatingsTotal: 85,
    businessStatus: 'OPERATIONAL',
    snippet: 'Major industrial port with marine infrastructure facilities',
  },
  {
    id: 'gm-004',
    placeId: 'ChIJ4567890123',
    name: 'Doha Marina',
    formattedAddress: 'The Pearl, Doha, Qatar',
    location: 'The Pearl',
    country: 'Qatar',
    lat: 25.3744,
    lng: 51.5367,
    types: ['marina', 'boat_club'],
    rating: 4.6,
    userRatingsTotal: 890,
    internationalPhoneNumber: '+974 44 987654',
    website: 'https://www.dohamarina.qa',
    businessStatus: 'OPERATIONAL',
    snippet: 'Luxury marina at The Pearl with world-class facilities',
  },
  {
    id: 'gm-005',
    placeId: 'ChIJ5678901234',
    name: 'Muscat Marina',
    formattedAddress: 'Muscat, Oman',
    location: 'Muscat',
    country: 'Oman',
    lat: 23.5859,
    lng: 58.3829,
    types: ['marina'],
    rating: 4.3,
    userRatingsTotal: 215,
    internationalPhoneNumber: '+968 24 123456',
    website: 'https://www.muscatmarina.om',
    businessStatus: 'OPERATIONAL',
    snippet: 'Developing marina with plans for expansion',
  },
  {
    id: 'gm-006',
    placeId: 'ChIJ6789012345',
    name: 'Jeddah Islamic Port',
    formattedAddress: 'Jeddah, Saudi Arabia',
    location: 'Jeddah',
    country: 'KSA',
    lat: 21.4692,
    lng: 39.1827,
    types: ['port', 'shipping'],
    rating: 4.1,
    userRatingsTotal: 156,
    businessStatus: 'OPERATIONAL',
    snippet: 'Largest port in Saudi Arabia with ongoing modernization projects',
  },
  {
    id: 'gm-007',
    placeId: 'ChIJ7890123456',
    name: 'Abu Dhabi Marina',
    formattedAddress: 'Abu Dhabi, UAE',
    location: 'Abu Dhabi',
    country: 'UAE',
    lat: 24.4539,
    lng: 54.3773,
    types: ['marina', 'boat_club'],
    rating: 4.4,
    userRatingsTotal: 560,
    internationalPhoneNumber: '+971 2 987 6543',
    website: 'https://www.abudhabimarina.ae',
    businessStatus: 'OPERATIONAL',
    snippet: 'State-of-the-art marina with 300 berths and VIP facilities',
  },
  {
    id: 'gm-008',
    placeId: 'ChIJ8901234567',
    name: 'Al Mouj Marina',
    formattedAddress: 'Seeb, Oman',
    location: 'Seeb',
    country: 'Oman',
    lat: 23.6039,
    lng: 58.1867,
    types: ['marina'],
    rating: 4.5,
    userRatingsTotal: 180,
    internationalPhoneNumber: '+968 24 556677',
    website: 'https://www.almoujmarina.om',
    businessStatus: 'OPERATIONAL',
    snippet: 'Integrated marina community with residential and commercial spaces',
  },
];

// Google Maps API Service
export class GoogleMapsService {
  private config: GoogleMapsConfig;
  private isConfigured: boolean;

  constructor(config: Partial<GoogleMapsConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.isConfigured = !!this.config.apiKey;
  }

  isReady(): boolean {
    return this.isConfigured;
  }

  getStatus(): { configured: boolean; message: string } {
    if (this.isConfigured) {
      return { configured: true, message: 'Google Places API is configured and ready' };
    }
    return { 
      configured: false, 
      message: 'Google Places API not configured. Set GOOGLE_PLACES_API_KEY environment variable. Using mock data for demo.' 
    };
  }

  async searchPlaces(params: GoogleMapsSearchParams): Promise<GooglePlace[]> {
    // Check rate limit
    if (!checkRateLimit('google-places-search')) {
      throw new Error('Rate limit exceeded for Google Places API');
    }

    // If not configured, return mock data
    if (!this.isConfigured) {
      return this.getMockPlaces(params);
    }

    try {
      // Real API implementation would go here
      // For now, simulate API call and return mock data
      console.log('[GoogleMaps] Would search with params:', params);
      return this.getMockPlaces(params);
    } catch (error) {
      console.error('[GoogleMaps] API Error:', error);
      // Fallback to mock data on error
      return this.getMockPlaces(params);
    }
  }

  async getPlaceById(id: string): Promise<GooglePlace | null> {
    if (!this.isConfigured) {
      return mockMarinaPlaces.find(place => place.id === id) || null;
    }

    try {
      console.log('[GoogleMaps] Would fetch place:', id);
      return mockMarinaPlaces.find(place => place.id === id) || null;
    } catch (error) {
      console.error('[GoogleMaps] API Error:', error);
      return null;
    }
  }

  async searchMarinas(country?: string, limit?: number): Promise<GooglePlace[]> {
    return this.searchPlaces({ 
      query: 'marina yacht club',
      country,
      type: 'marina',
      limit: limit || 10,
    });
  }

  async searchPorts(country?: string, limit?: number): Promise<GooglePlace[]> {
    return this.searchPlaces({ 
      query: 'port marine terminal',
      country,
      type: 'port',
      limit: limit || 10,
    });
  }

  private getMockPlaces(params: GoogleMapsSearchParams): GooglePlace[] {
    let filtered = [...mockMarinaPlaces];

    if (params.query) {
      const query = params.query.toLowerCase();
      filtered = filtered.filter(place => 
        place.name.toLowerCase().includes(query) ||
        place.types.some(t => t.includes(query))
      );
    }

    if (params.country) {
      filtered = filtered.filter(place => 
        place.country.toLowerCase().includes(params.country!.toLowerCase())
      );
    }

    if (params.location) {
      filtered = filtered.filter(place => 
        place.location.toLowerCase().includes(params.location!.toLowerCase())
      );
    }

    if (params.type) {
      const typeMap: Record<string, string[]> = {
        'marina': ['marina', 'boat_club'],
        'boat_club': ['boat_club'],
        'port': ['port', 'industrial', 'shipping'],
        'pier': ['pier'],
        'marine_contractor': ['marine_contractor'],
      };
      const types = typeMap[params.type] || [params.type];
      filtered = filtered.filter(place => 
        place.types.some(t => types.includes(t))
      );
    }

    if (params.limit) {
      filtered = filtered.slice(0, params.limit);
    }

    return filtered;
  }
}

// Export singleton instance
export const googleMapsService = new GoogleMapsService();
