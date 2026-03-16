'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import VideoList, { VideoListProps } from '@/components/VideoList';
import SearchInput from '@/components/SearchInput';
import { searchVideos, Video } from '@/lib/api';

/**
 * Search results page
 */
export default function SearchPage(): JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalVideos, setTotalVideos] = useState(0);
  const [query, setQuery] = useState(searchParams.get('q') ?? '');

  const limit = 20;

  /**
   * Load search results when query changes
   */
  useEffect(() => {
    if (!query.trim()) {
      setVideos([]);
      return;
    }

    const loadResults = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchVideos({ q: query, page, limit });
        setVideos(response.data);
        if (response.pagination) {
          setTotalVideos(response.pagination.total);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to search videos';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadResults();
  }, [query, page]);

  /**
   * Handle new search
   */
  const handleSearch = (searchQuery: string): void => {
    setQuery(searchQuery);
    setPage(1);
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  /**
   * Handle video click
   */
  const handleVideoClick = (videoId: number): void => {
    router.push(`/video/${videoId}`);
  };

  /**
   * Handle pagination
   */
  const handleNextPage = (): void => {
    if (page * limit < totalVideos) {
      setPage((p) => p + 1);
    }
  };

  const handlePrevPage = (): void => {
    if (page > 1) {
      setPage((p) => p - 1);
    }
  };

  const videoListProps: VideoListProps = {
    videos: videos.map((v) => ({
      id: v.id,
      title: v.title,
      thumbnailUrl: v.thumbnailUrl,
      uploader: v.uploader,
      views: v.views,
      duration: v.duration,
    })),
    isLoading,
    error,
    onVideoClick: handleVideoClick,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">XCurator</h1>
          <SearchInput onSearch={handleSearch} className="max-w-2xl" />
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {query && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Search results for "{query}"
            </h2>
            {totalVideos > 0 && (
              <p className="text-gray-600">Found {totalVideos} videos</p>
            )}
            <div className="mt-6">
              <VideoList {...videoListProps} />
            </div>
          </div>
        )}

        {!query && (
          <div className="text-center text-gray-500">
            <p>Enter a search term to find videos</p>
          </div>
        )}

        {/* Pagination */}
        {query && !isLoading && !error && totalVideos > limit && (
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={handlePrevPage}
              disabled={page === 1}
              className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 hover:bg-blue-700"
            >
              Previous
            </button>
            <span className="text-gray-700">
              Page {page} of {Math.ceil(totalVideos / limit)}
            </span>
            <button
              onClick={handleNextPage}
              disabled={page * limit >= totalVideos}
              className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 hover:bg-blue-700"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
