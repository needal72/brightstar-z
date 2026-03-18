/**
 * Mock Data for Lead Discovery
 * Used when external APIs are not configured
 */

import { COUNTRIES, INDUSTRY_TYPES, CATEGORIES, PROJECT_SCALES, DISCOVERY_SOURCES } from '@/lib/validations/lead'

export interface MockLead {
  companyName: string
  contactName: string
  email: string
  phone: string
  location: string
  country: string
  industryType: string
  category: string
  projectScale: string
  discoverySource: string
  estimatedValue: number
  painPoints: string[]
  notes: string
}

// Realistic GCC marine construction companies
export const MOCK_LEADS: MockLead[] = [
  // Bahrain
  {
    companyName: 'Bahrain Marina Development Co.',
    contactName: 'Ahmed Al-Mahmoud',
    email: 'a.mahmoud@bahrainmarina.bh',
    phone: '+973 1775 0001',
    location: 'Manama',
    country: 'Bahrain',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'LinkedIn',
    estimatedValue: 850000,
    painPoints: ['Rusting Docks', 'High Maintenance Costs'],
    notes: 'Planning expansion of existing marina facility',
  },
  {
    companyName: 'Amwaj Islands Yacht Club',
    contactName: 'Sarah Williams',
    email: 'sarah.w@amwajyacht.bh',
    phone: '+973 1775 0023',
    location: 'Amwaj Islands',
    country: 'Bahrain',
    industryType: 'Private Owner',
    category: 'Private/Residential',
    projectScale: 'Medium',
    discoverySource: 'Google Maps',
    estimatedValue: 320000,
    painPoints: ['Barnacle Issues', 'Safety Concerns'],
    notes: 'Looking to upgrade residential docking facilities',
  },
  {
    companyName: 'Bahrain Port Authority',
    contactName: 'Khalid Bin Ali',
    email: 'k.bin.ali@ports.bh',
    phone: '+973 1733 5500',
    location: 'Mina Salman',
    country: 'Bahrain',
    industryType: 'Port Authority',
    category: 'Barge Service',
    projectScale: 'Large',
    discoverySource: 'Construction News',
    estimatedValue: 1500000,
    painPoints: ['Outdated Infrastructure', 'Environmental Regulations'],
    notes: 'Major port modernization project announced',
  },

  // KSA
  {
    companyName: 'Jeddah Waterfront Development',
    contactName: 'Mohammed Al-Rashid',
    email: 'm.rashid@jeddahwaterfront.sa',
    phone: '+966 12 669 0000',
    location: 'Jeddah',
    country: 'KSA',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'LinkedIn',
    estimatedValue: 2200000,
    painPoints: ['Corrosion Problems', 'High Maintenance Costs'],
    notes: 'Red Sea waterfront development project',
  },
  {
    companyName: 'King Abdullah Economic City Marina',
    contactName: 'Fahad Al-Qahtani',
    email: 'f.qahtani@kaec.sa',
    phone: '+966 12 889 0000',
    location: 'Rabigh',
    country: 'KSA',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'Construction News',
    estimatedValue: 3500000,
    painPoints: ['Outdated Infrastructure'],
    notes: 'New marina construction in KAEC',
  },
  {
    companyName: 'NEOM Marine Infrastructure',
    contactName: 'Prince Ahmad Foundation',
    email: 'marine@neom.sa',
    phone: '+966 14 000 0000',
    location: 'Tabuk',
    country: 'KSA',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'Construction News',
    estimatedValue: 5000000,
    painPoints: ['Environmental Regulations'],
    notes: 'Mega project marine infrastructure needs',
  },

  // UAE
  {
    companyName: 'Dubai Marina Yacht Club',
    contactName: 'Hassan Al-Mansoori',
    email: 'h.mansoori@dubaimarina.ae',
    phone: '+971 4 399 0000',
    location: 'Dubai Marina',
    country: 'UAE',
    industryType: 'Private Owner',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'LinkedIn',
    estimatedValue: 1800000,
    painPoints: ['Barnacle Issues', 'Frequent Repairs'],
    notes: 'Annual maintenance and upgrade cycle',
  },
  {
    companyName: 'Abu Dhabi Ports Company',
    contactName: 'Saeed Al-Dhaheri',
    email: 's.dhaheri@adports.ae',
    phone: '+971 2 610 0000',
    location: 'Abu Dhabi',
    country: 'UAE',
    industryType: 'Port Authority',
    category: 'Barge Service',
    projectScale: 'Large',
    discoverySource: 'LinkedIn',
    estimatedValue: 4000000,
    painPoints: ['Rusting Docks', 'Safety Concerns'],
    notes: 'Khalifa Port expansion project',
  },
  {
    companyName: 'Sharjah Waterfront City',
    contactName: 'Omar Bu Rashid',
    email: 'o.rashid@sharjahwaterfront.ae',
    phone: '+971 6 555 0000',
    location: 'Sharjah',
    country: 'UAE',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'Google Maps',
    estimatedValue: 2800000,
    painPoints: ['Corrosion Problems', 'High Maintenance Costs'],
    notes: 'New waterfront development underway',
  },
  {
    companyName: 'Palm Jumeirah Private Docks',
    contactName: 'Rashid Al-Maktoum',
    email: 'private@palmjumeirah.ae',
    phone: '+971 4 399 8000',
    location: 'Palm Jumeirah',
    country: 'UAE',
    industryType: 'Private Owner',
    category: 'Private/Residential',
    projectScale: 'Medium',
    discoverySource: 'Google Maps',
    estimatedValue: 450000,
    painPoints: ['Barnacle Issues'],
    notes: 'High-end residential dock replacements',
  },

  // Oman
  {
    companyName: 'Muscat Marina Development',
    contactName: 'Salim Al-Balushi',
    email: 's.balushi@muscatmarina.om',
    phone: '+968 2469 0000',
    location: 'Muscat',
    country: 'Oman',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Medium',
    discoverySource: 'LinkedIn',
    estimatedValue: 750000,
    painPoints: ['Rusting Docks', 'Frequent Repairs'],
    notes: 'Waterfront development in progress',
  },
  {
    companyName: 'Sultan Qaboos Port Authority',
    contactName: 'Hamad Al-Habsi',
    email: 'h.habsi@ports.om',
    phone: '+968 2469 5000',
    location: 'Muscat',
    country: 'Oman',
    industryType: 'Port Authority',
    category: 'Barge Service',
    projectScale: 'Large',
    discoverySource: 'Construction News',
    estimatedValue: 2000000,
    painPoints: ['Outdated Infrastructure', 'Environmental Regulations'],
    notes: 'Port modernization initiative',
  },
  {
    companyName: 'Salalah Maritime Services',
    contactName: 'Ali Al-Lawati',
    email: 'a.lawati@salalahmaritime.om',
    phone: '+968 2321 0000',
    location: 'Salalah',
    country: 'Oman',
    industryType: 'Marine Contractor',
    category: 'Barge Service',
    projectScale: 'Medium',
    discoverySource: 'LinkedIn',
    estimatedValue: 650000,
    painPoints: ['Corrosion Problems'],
    notes: 'Looking for reliable marine construction partners',
  },

  // Qatar
  {
    companyName: 'The Pearl Qatar Marina',
    contactName: 'Abdullah Al-Thani',
    email: 'a.thani@thepearl.qa',
    phone: '+974 4499 0000',
    location: 'The Pearl',
    country: 'Qatar',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'LinkedIn',
    estimatedValue: 3000000,
    painPoints: ['High Maintenance Costs', 'Barnacle Issues'],
    notes: 'Luxury marina upgrade project',
  },
  {
    companyName: 'Hamad Port Authority',
    contactName: 'Mohammed Al-Kuwari',
    email: 'm.kuwari@hamadport.qa',
    phone: '+974 4499 8000',
    location: 'Hamad Port',
    country: 'Qatar',
    industryType: 'Port Authority',
    category: 'Barge Service',
    projectScale: 'Large',
    discoverySource: 'Construction News',
    estimatedValue: 4500000,
    painPoints: ['Outdated Infrastructure', 'Safety Concerns'],
    notes: 'Major port expansion underway',
  },
  {
    companyName: 'Lusail City Waterfront',
    contactName: 'Khalid Al-Misnad',
    email: 'k.misnad@lusailcity.qa',
    phone: '+974 4455 0000',
    location: 'Lusail',
    country: 'Qatar',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'Google Maps',
    estimatedValue: 2500000,
    painPoints: ['Environmental Regulations'],
    notes: 'New waterfront development project',
  },
  {
    companyName: 'Doha Yacht Club',
    contactName: 'Nasser Al-Ansari',
    email: 'n.ansari@dohayacht.qa',
    phone: '+974 4444 0000',
    location: 'Doha',
    country: 'Qatar',
    industryType: 'Private Owner',
    category: 'Private/Residential',
    projectScale: 'Medium',
    discoverySource: 'Google Maps',
    estimatedValue: 380000,
    painPoints: ['Rusting Docks', 'Frequent Repairs'],
    notes: 'Club facility modernization',
  },

  // Additional High-Value Leads
  {
    companyName: 'Al Marjan Island Development',
    contactName: 'Saif Al-Nahyan',
    email: 's.nahyan@marjan.ae',
    phone: '+971 7 244 0000',
    location: 'Ras Al Khaimah',
    country: 'UAE',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'Construction News',
    estimatedValue: 3200000,
    painPoints: ['Corrosion Problems', 'High Maintenance Costs'],
    notes: 'Island development with extensive marine infrastructure',
  },
  {
    companyName: 'Al Duqm Port & Drydock',
    contactName: 'Majid Al-Rahbi',
    email: 'm.rahbi@duqm.om',
    phone: '+968 2244 0000',
    location: 'Duqm',
    country: 'Oman',
    industryType: 'Port Authority',
    category: 'Barge Service',
    projectScale: 'Large',
    discoverySource: 'LinkedIn',
    estimatedValue: 6000000,
    painPoints: ['Outdated Infrastructure'],
    notes: 'Major industrial port development',
  },
  {
    companyName: 'Red Sea Global Marina',
    contactName: 'Bandar Al-Harbi',
    email: 'b.harbi@redseaglobal.sa',
    phone: '+966 14 888 0000',
    location: 'Red Sea',
    country: 'KSA',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    discoverySource: 'Construction News',
    estimatedValue: 8000000,
    painPoints: ['Environmental Regulations'],
    notes: 'Luxury tourism project marine infrastructure',
  },
]

/**
 * Filter mock leads by criteria
 */
export function filterMockLeads(filters: {
  country?: string
  industryType?: string
  discoverySource?: string
  searchQuery?: string
}): MockLead[] {
  return MOCK_LEADS.filter((lead) => {
    if (filters.country && filters.country !== 'All' && lead.country !== filters.country) {
      return false
    }
    if (filters.industryType && filters.industryType !== 'All' && lead.industryType !== filters.industryType) {
      return false
    }
    if (filters.discoverySource && filters.discoverySource !== 'All' && lead.discoverySource !== filters.discoverySource) {
      return false
    }
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase()
      return (
        lead.companyName.toLowerCase().includes(query) ||
        lead.contactName.toLowerCase().includes(query) ||
        lead.location.toLowerCase().includes(query)
      )
    }
    return true
  })
}

/**
 * Get unique values from mock data
 */
export function getMockDataStats() {
  return {
    totalLeads: MOCK_LEADS.length,
    byCountry: COUNTRIES.reduce((acc, country) => {
      acc[country] = MOCK_LEADS.filter((l) => l.country === country).length
      return acc
    }, {} as Record<string, number>),
    byIndustry: INDUSTRY_TYPES.reduce((acc, type) => {
      acc[type] = MOCK_LEADS.filter((l) => l.industryType === type).length
      return acc
    }, {} as Record<string, number>),
    totalValue: MOCK_LEADS.reduce((sum, l) => sum + l.estimatedValue, 0),
  }
}
