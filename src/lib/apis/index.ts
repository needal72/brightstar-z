/**
 * External API Services Index
 * Central export for all external API integrations
 */

export { linkedInService, LinkedInService } from './linkedin';
export type { LinkedInLead, LinkedInSearchParams, LinkedInConfig } from './linkedin';

export { googleMapsService, GoogleMapsService } from './google-maps';
export type { GooglePlace, GoogleMapsSearchParams, GoogleMapsConfig } from './google-maps';

export { apolloService, ApolloService } from './apollo';
export type { ApolloLead, ApolloSearchParams, ApolloEnrichmentParams, ApolloConfig } from './apollo';

export { constructionNewsService, ConstructionNewsService } from './construction-news';
export type { ConstructionNewsItem, ConstructionNewsParams, ConstructionNewsConfig } from './construction-news';

// Combined lead discovery function
import { linkedInService } from './linkedin';
import { googleMapsService } from './google-maps';
import { apolloService } from './apollo';
import { constructionNewsService } from './construction-news';

export interface DiscoveryResult {
  linkedIn: Awaited<ReturnType<typeof linkedInService.searchLeads>>;
  googlePlaces: Awaited<ReturnType<typeof googleMapsService.searchPlaces>>;
  apollo: Awaited<ReturnType<typeof apolloService.searchLeads>>;
  constructionNews: Awaited<ReturnType<typeof constructionNewsService.searchNews>>;
}

export interface DiscoveryParams {
  country?: string;
  industry?: string;
  keywords?: string;
  limit?: number;
}

// Perform multi-source lead discovery
export async function discoverLeads(params: DiscoveryParams): Promise<DiscoveryResult> {
  const [linkedIn, googlePlaces, apollo, constructionNews] = await Promise.all([
    linkedInService.searchLeads({
      location: params.country,
      industry: params.industry,
      keywords: params.keywords,
      limit: params.limit || 10,
    }),
    googleMapsService.searchPlaces({
      country: params.country,
      query: params.keywords,
      limit: params.limit || 10,
    }),
    apolloService.searchLeads({
      country: params.country,
      industry: params.industry,
      organizationName: params.keywords,
      limit: params.limit || 10,
    }),
    constructionNewsService.searchNews({
      country: params.country,
      keywords: params.keywords ? [params.keywords] : undefined,
      limit: params.limit || 10,
    }),
  ]);

  return {
    linkedIn,
    googlePlaces,
    apollo,
    constructionNews,
  };
}

// Get API status for all services
export function getAPIStatus() {
  return {
    linkedIn: linkedInService.getStatus(),
    googleMaps: googleMapsService.getStatus(),
    apollo: apolloService.getStatus(),
    constructionNews: constructionNewsService.getStatus(),
  };
}
