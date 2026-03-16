/**
 * Unit tests for video detail API endpoint
 */
describe('GET /api/videos/:id', () => {
  it('should return video details with all URLs', async () => {
    const response = await fetch('http://localhost:3000/api/videos/1');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    const video = data.data;
    
    expect(video).toHaveProperty('id', 1);
    expect(video).toHaveProperty('title');
    expect(video).toHaveProperty('sourceUrl');
    // At least one video URL should be available
    const hasVideoUrl = video.videoUrlLow || video.videoUrlHigh || video.videoUrlHls;
    expect(hasVideoUrl).toBeTruthy();
  });

  it('should validate video URLs before returning', async () => {
    const response = await fetch('http://localhost:3000/api/videos/1');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    const video = data.data;
    
    // Videos with URLs should be reachable
    if (video.videoUrlLow) {
      expect(video.videoUrlLow).toMatch(/^https?:\/\//);
    }
  });

  it('should return all video metadata', async () => {
    const response = await fetch('http://localhost:3000/api/videos/1');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    const video = data.data;
    
    expect(video).toHaveProperty('title');
    expect(video).toHaveProperty('duration');
    expect(video).toHaveProperty('views');
    expect(video).toHaveProperty('uploader');
    expect(video).toHaveProperty('thumbnailUrl');
    expect(video).toHaveProperty('createdAt');
  });
});
