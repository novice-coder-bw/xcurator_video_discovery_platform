'use client';

import React, { useState, useEffect } from 'react';
import VideoPlayer from '@/components/VideoPlayer';
import { getVideo, Video } from '@/lib/api';

/**
 * Video detail page for watching videos
 */
export default function VideoDetailPage({
  params,
}: {
  params: { id: string };
}): JSX.Element {
  const videoId = parseInt(params.id, 10);
  const [video, setVideo] = useState<Video | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qualityPreference, setQualityPreference] = useState<'low' | 'high'>('low');

  /**
   * Load video on mount
   */
  useEffect(() => {
    const loadVideo = async (): Promise<void> => {
      try {
        if (Number.isNaN(videoId)) {
          throw new Error('Invalid video ID');
        }

        setIsLoading(true);
        setError(null);
        const response = await getVideo(videoId);
        setVideo(response.data);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load video';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideo();
  }, [videoId]);

  /**
   * Get appropriate video URL based on quality preference
   */
  const getVideoUrl = (): string | null => {
    if (!video) return null;

    if (qualityPreference === 'high') {
      return video.videoUrlHigh ?? video.videoUrlHls ?? video.videoUrlLow ?? null;
    }
    return video.videoUrlLow ?? video.videoUrlHls ?? video.videoUrlHigh ?? null;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white">Loading video...</p>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-red-500">{error ?? 'Video not found'}</p>
      </div>
    );
  }

  const videoUrl = getVideoUrl();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Video Player */}
      <div className="aspect-video bg-black">
        <VideoPlayer
          src={videoUrl ?? undefined}
          title={video.title}
          posterImage={video.thumbnailUrl}
          controls
          autoPlay
          className="w-full h-full"
        />
      </div>

      {/* Video Details */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Title */}
        <h1 className="text-4xl font-bold mb-4">{video.title}</h1>

        {/* Metadata */}
        <div className="flex flex-wrap gap-6 mb-6 text-gray-300">
          {video.uploader && (
            <div>
              <p className="text-sm text-gray-500">Uploaded by</p>
              <p className="text-lg">{video.uploader}</p>
            </div>
          )}
          {video.views && (
            <div>
              <p className="text-sm text-gray-500">Views</p>
              <p className="text-lg">{video.views}</p>
            </div>
          )}
          {video.duration && (
            <div>
              <p className="text-sm text-gray-500">Duration</p>
              <p className="text-lg">{video.duration}</p>
            </div>
          )}
        </div>

        {/* Quality Selection */}
        <div className="mb-6">
          <label className="block text-sm text-gray-400 mb-2">Video Quality</label>
          <div className="flex gap-2">
            <button
              onClick={() => setQualityPreference('low')}
              className={`px-4 py-2 rounded ${
                qualityPreference === 'low'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Low
            </button>
            <button
              onClick={() => setQualityPreference('high')}
              className={`px-4 py-2 rounded ${
                qualityPreference === 'high'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              High
            </button>
          </div>
        </div>

        {/* Source */}
        {video.sourceUrl && (
          <div>
            <p className="text-sm text-gray-500 mb-2">Source</p>
            <a
              href={video.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-400 break-all"
            >
              {video.sourceUrl}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
