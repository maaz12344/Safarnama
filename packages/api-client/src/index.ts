import type {
  ApiErrorResponse,
  ApiResponse,
  ArReconstructionDto,
  AssistantCitationDto,
  AssistantReferencedDestinationDto,
  AssistantResponseDto,
  AssistantTurnInput,
  AttractionSummaryDto,
  CreateTripResponseDto,
  DestinationDetailDto,
  DestinationSummaryDto,
  HealthPayload,
  Locale,
  MapClientConfigDto,
  PaginatedResult,
  ReadinessPayload,
  RouteEstimateDto,
  StateSummaryDto,
  TourismCategoryDto,
  TransportPreference,
  TripPlanDto,
  VirtualSceneDto,
} from '@safarnama/shared-types';

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly requestId?: string;

  constructor(message: string, statusCode: number, code: string, requestId?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.code = code;
    this.requestId = requestId;
  }
}

export interface ApiClientOptions {
  baseUrl: string;
  fetchImpl?: typeof fetch;
}

export class SafarnamaApiClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '');
    this.fetchImpl = options.fetchImpl ?? ((...args) => fetch(...args));
  }

  async getHealth(): Promise<ApiResponse<HealthPayload>> {
    return this.request<HealthPayload>('/health');
  }

  async getReadiness(): Promise<ApiResponse<ReadinessPayload>> {
    return this.request<ReadinessPayload>('/health/ready');
  }

  async getStates(params?: {
    type?: 'state' | 'ut';
    region?: string;
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResult<StateSummaryDto>>> {
    const query = this.toSearchParams(params);
    return this.request<PaginatedResult<StateSummaryDto>>(`/states${query}`);
  }

  async getCategories(): Promise<ApiResponse<TourismCategoryDto[]>> {
    return this.request<TourismCategoryDto[]>('/categories');
  }

  async getDestinations(params?: {
    locale?: Locale;
    stateCode?: string;
    category?: string;
    region?: string;
    season?: 'winter' | 'summer' | 'monsoon';
    q?: string;
    minLat?: number;
    minLng?: number;
    maxLat?: number;
    maxLng?: number;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResult<DestinationSummaryDto>>> {
    const query = this.toSearchParams(params);
    return this.request<PaginatedResult<DestinationSummaryDto>>(`/destinations${query}`);
  }

  async getDestinationBySlug(
    slug: string,
    locale: Locale = 'en',
  ): Promise<ApiResponse<DestinationDetailDto>> {
    return this.request<DestinationDetailDto>(
      `/destinations/${encodeURIComponent(slug)}?locale=${locale}`,
    );
  }

  async getNearbyDestinations(params: {
    lat: number;
    lng: number;
    radiusKm?: number;
    limit?: number;
    locale?: Locale;
    excludeSlug?: string;
  }): Promise<ApiResponse<DestinationSummaryDto[]>> {
    const query = this.toSearchParams(params);
    return this.request<DestinationSummaryDto[]>(`/destinations/nearby${query}`);
  }

  async getAttractions(params?: {
    locale?: Locale;
    destinationSlug?: string;
    stateCode?: string;
    kind?: string;
    q?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResult<AttractionSummaryDto>>> {
    const query = this.toSearchParams(params);
    return this.request<PaginatedResult<AttractionSummaryDto>>(`/attractions${query}`);
  }

  async getMapConfig(): Promise<ApiResponse<MapClientConfigDto>> {
    return this.request<MapClientConfigDto>('/maps/config');
  }

  async estimateRoute(params: {
    originLat: number;
    originLng: number;
    destLat: number;
    destLng: number;
    mode?: TransportPreference;
  }): Promise<ApiResponse<RouteEstimateDto>> {
    const query = this.toSearchParams(params);
    return this.request<RouteEstimateDto>(`/maps/route-estimate${query}`);
  }

  async generateTripPreview(input: Record<string, unknown>): Promise<ApiResponse<TripPlanDto>> {
    return this.request<TripPlanDto>('/trips/generate-preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  }

  async createTrip(input: Record<string, unknown>): Promise<ApiResponse<CreateTripResponseDto>> {
    return this.request<CreateTripResponseDto>('/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  }

  async updateTrip(
    id: string,
    ownerToken: string,
    input: Record<string, unknown>,
  ): Promise<ApiResponse<TripPlanDto>> {
    return this.request<TripPlanDto>(`/trips/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-trip-owner-token': ownerToken,
      },
      body: JSON.stringify(input),
    });
  }

  async getSharedTrip(shareSlug: string): Promise<ApiResponse<TripPlanDto>> {
    return this.request<TripPlanDto>(`/trips/shared/${encodeURIComponent(shareSlug)}`);
  }

  async retrieveGroundedContext(input: {
    query: string;
    locale?: Locale;
    limit?: number;
  }): Promise<
    ApiResponse<{
      query: string;
      retrievalLatencyMs: number;
      snippets: Array<{
        sourceId: string;
        destinationSlug: string;
        destinationName: string;
        stateName: string;
        score: number;
        excerpt: string;
      }>;
      citations: AssistantCitationDto[];
      referencedDestinations: AssistantReferencedDestinationDto[];
      blockedInjectionCount: number;
    }>
  > {
    return this.request('/assistant/retrieve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  }

  async askAssistant(input: {
    message: string;
    locale?: Locale;
    history?: AssistantTurnInput[];
    preferredOriginLabel?: string;
    preferredBudgetTier?: 'budget' | 'midrange' | 'comfort';
    preferredDays?: number;
    includeItineraryPreview?: boolean;
  }): Promise<ApiResponse<AssistantResponseDto>> {
    return this.request<AssistantResponseDto>('/assistant/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  }

  async getVirtualScenes(): Promise<ApiResponse<VirtualSceneDto[]>> {
    return this.request<VirtualSceneDto[]>('/virtual/scenes');
  }

  async getArReconstructions(): Promise<ApiResponse<ArReconstructionDto[]>> {
    return this.request<ArReconstructionDto[]>('/virtual/ar-reconstructions');
  }

  private toSearchParams(params?: Record<string, string | number | undefined>): string {
    if (!params) return '';
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        sp.set(key, String(value));
      }
    }
    const qs = sp.toString();
    return qs ? `?${qs}` : '';
  }

  private async request<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.headers ?? {}),
      },
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw new ApiClientError(
        `Unexpected response content type (${response.status})`,
        response.status,
        'INVALID_RESPONSE',
      );
    }

    const payload = (await response.json()) as ApiResponse<T>;
    if (!response.ok && payload.success === false) {
      const errBody = payload as ApiErrorResponse;
      throw new ApiClientError(
        errBody.error.message,
        response.status,
        errBody.error.code,
        errBody.error.requestId,
      );
    }

    return payload;
  }
}
