import { createLogger } from '../logger';

const log = createLogger('video-service');

/**
 * Video service for handling business logic related to videos
 */

/**
 * Just-in-time (JIT) URL validation
 * Validates that a video URL is still accessible before serving to client
 */
export const validateVideoUrl = async (url: string, _timeout = 5000): Promise<boolean> => {
  try {
    // TODO: Implement actual HTTP HEAD request to validate URL
    // For now, return true for mock implementation
    log.debug('Validating video URL', { url });
    
    // In production, would do:
    // const response = await fetch(url, { method: 'HEAD', timeout });
    // return response.ok;
    
    return true;
  } catch (err) {
    log.warn('Video URL validation failed', {
      url,
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
};

/**
 * Get best available video URL based on quality preference
 */
export const getBestVideoUrl = (
  videoUrlLow?: string,
  videoUrlHigh?: string,
  videoUrlHls?: string,
  preferHighQuality = false
): string | null => {
  if (preferHighQuality) {
    return videoUrlHigh ?? videoUrlHls ?? videoUrlLow ?? null;
  }
  return videoUrlLow ?? videoUrlHls ?? videoUrlHigh ?? null;
};

/**
 * Format video metadata for API response
 */
export const formatVideoForResponse = (video: any): any => {
  return {
    id: video.id,
    title: video.title,
    thumbnailUrl: video.thumbnailUrl,
    videoUrlLow: video.videoUrlLow,
    videoUrlHigh: video.videoUrlHigh,
    videoUrlHls: video.videoUrlHls,
    duration: video.duration,
    views: video.views,
    uploader: video.uploader,
    sourceUrl: video.sourceUrl,
    createdAt: video.createdAt,
  };
};

export default {
  validateVideoUrl,
  getBestVideoUrl,
  formatVideoForResponse,
};
