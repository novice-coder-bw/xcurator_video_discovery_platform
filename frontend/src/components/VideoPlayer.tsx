'use client';

import React from 'react';

/**
 * Video player component props
 */
export interface VideoPlayerProps {
  src?: string;
  title?: string;
  posterImage?: string;
  controls?: boolean;
  autoPlay?: boolean;
  className?: string;
}

/**
 * Video player component for playing HLS/MP4 streams
 */
export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  title = 'Video player',
  posterImage,
  controls = true,
  autoPlay = false,
  className = '',
}) => {
  const [error, setError] = React.useState<string | null>(null);

  const handleError = (_e: React.SyntheticEvent<HTMLVideoElement>): void => {
    setError('Failed to load video. Please try another quality.');
  };

  if (!src) {
    return (
      <div className={`bg-gray-900 flex items-center justify-center ${className}`}>
        <p className="text-white">No video URL provided</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-gray-900 flex items-center justify-center ${className}`}>
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className={`bg-black ${className}`}>
      <video
        src={src}
        poster={posterImage}
        title={title}
        controls={controls}
        autoPlay={autoPlay}
        className="w-full h-full"
        onError={handleError}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default VideoPlayer;
