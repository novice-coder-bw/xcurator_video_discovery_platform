'use client';

import React from 'react';

/**
 * Video card interface
 */
export interface VideoCardProps {
  id: number;
  title: string;
  thumbnailUrl?: string;
  uploader?: string;
  views?: string;
  duration?: string;
  onClick?: (id: number) => void;
}

/**
 * Video card component for displaying individual video
 */
const VideoCard: React.FC<VideoCardProps> = ({
  id,
  title,
  thumbnailUrl,
  uploader,
  views,
  duration,
  onClick,
}) => {
  return (
    <div
      className="cursor-pointer hover:shadow-lg transition-shadow rounded-lg overflow-hidden bg-white shadow"
      onClick={() => onClick?.(id)}
    >
      <div className="relative bg-gray-200 aspect-video">
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <span className="text-gray-400">No thumbnail</span>
          </div>
        )}
        {duration && (
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
            {duration}
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm line-clamp-2 mb-1">{title}</h3>
        {uploader && (
          <p className="text-gray-600 text-xs mb-1">{uploader}</p>
        )}
        {views && (
          <p className="text-gray-500 text-xs">{views} views</p>
        )}
      </div>
    </div>
  );
};

/**
 * Video list interface
 */
export interface VideoListProps {
  videos: VideoCardProps[];
  isLoading?: boolean;
  error?: string | null;
  onVideoClick?: (id: number) => void;
}

/**
 * Video list component for displaying grid of videos
 */
export const VideoList: React.FC<VideoListProps> = ({
  videos,
  isLoading = false,
  error = null,
  onVideoClick,
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-gray-500">Loading videos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-gray-500">No videos found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          {...video}
          onClick={onVideoClick}
        />
      ))}
    </div>
  );
};

export default VideoList;
