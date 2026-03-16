'use client';

/**
 * API client for communicating with the backend
 */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiResponse<T> {
  data: T;
  pagination?: PaginationMeta;
}

export interface Video {
  id: number;
  title: string;
  thumbnailUrl?: string;
  videoUrlLow?: string;
  videoUrlHigh?: string;
  videoUrlHls?: string;
  duration?: string;
  views?: string;
  uploader?: string;
  sourceUrl: string;
  createdAt: string;
}

export interface SearchParams {
  q: string;
  page?: number;
  limit?: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * Make an API request
 */
async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const url = new URL(endpoint, API_URL).toString();
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as ApiResponse<T>;
  return data;
}

/**
 * Get paginated list of videos
 */
export async function getVideos(page = 1, limit = 20): Promise<ApiResponse<Video[]>> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiRequest<Video[]>(`/api/videos?${params}`);
}

/**
 * Get a single video by ID
 */
export async function getVideo(id: number): Promise<ApiResponse<Video>> {
  return apiRequest<Video>(`/api/videos/${id}`);
}

/**
 * Search videos
 */
export async function searchVideos(params: SearchParams): Promise<ApiResponse<Video[]>> {
  const searchParams = new URLSearchParams({
    q: params.q,
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 20),
  });
  return apiRequest<Video[]>(`/api/search?${searchParams}`);
}

/**
 * Get all tags
 */
export async function getTags(page = 1, limit = 50): Promise<ApiResponse<any[]>> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiRequest<any[]>(`/api/tags?${params}`);
}

/**
 * Get videos for a specific tag
 */
export async function getVideosByTag(tag: string, page = 1, limit = 20): Promise<ApiResponse<Video[]>> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiRequest<Video[]>(`/api/tags/${encodeURIComponent(tag)}/videos?${params}`);
}

/**
 * Get all performers
 */
export async function getPerformers(page = 1, limit = 50): Promise<ApiResponse<any[]>> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiRequest<any[]>(`/api/performers?${params}`);
}

/**
 * Get videos for a specific performer
 */
export async function getVideosByPerformer(id: number, page = 1, limit = 20): Promise<ApiResponse<Video[]>> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiRequest<Video[]>(`/api/performers/${id}/videos?${params}`);
}

export default {
  getVideos,
  getVideo,
  searchVideos,
  getTags,
  getVideosByTag,
  getPerformers,
  getVideosByPerformer,
};
