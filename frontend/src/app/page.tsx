'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import VideoList, { VideoListProps } from '@/components/VideoList';
import SearchInput from '@/components/SearchInput';
import { getVideos, Video } from '@/lib/api';

/**
 * Homepage for browsing latest videos
 */
export default function HomePage(): JSX.Element {
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalVideos, setTotalVideos] = useState(0);

  const limit = 20;

  /**
   * Load videos on mount and when page changes
   */
  useEffect(() => {
    const loadVideos = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await getVideos(page, limit);
        setVideos(response.data);
        if (response.pagination) {
          setTotalVideos(response.pagination.total);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load videos';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideos();
  }, [page]);

  /**
   * Handle video click to navigate to detail page
   */
  const handleVideoClick = (videoId: number): void => {
    router.push(`/video/${videoId}`);
  };

  /**
   * Handle search submission
   */
  const handleSearch = (query: string): void => {
    router.push(`/search?q=${encodeURIComponent(query)}`);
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
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Latest Videos</h2>
          <VideoList {...videoListProps} />
        </div>

        {/* Pagination */}
        {!isLoading && !error && totalVideos > limit && (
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
