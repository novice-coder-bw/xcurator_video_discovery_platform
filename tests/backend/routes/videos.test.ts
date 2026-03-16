/**
 * Unit tests for videos API endpoint
 */
describe('GET /api/videos', () => {
  it('should return paginated list of videos', async () => {
    const response = await fetch('http://localhost:3000/api/videos?page=1&limit=20');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data).toHaveProperty('data');
    expect(data).toHaveProperty('pagination');
    expect(Array.isArray(data.data)).toBe(true);
  });

  it('should return 400 for invalid page parameter', async () => {
    const response = await fetch('http://localhost:3000/api/videos?page=invalid');
    expect(response.status).toBe(400);
  });

  it('should respect limit parameter', async () => {
    const response = await fetch('http://localhost:3000/api/videos?page=1&limit=5');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.pagination.limit).toBe(5);
  });

  it('should not exceed maximum limit of 100', async () => {
    const response = await fetch('http://localhost:3000/api/videos?page=1&limit=150');
    expect(response.status).toBe(400);
  });
});

describe('GET /api/videos/:id', () => {
  it('should return a single video', async () => {
    const response = await fetch('http://localhost:3000/api/videos/1');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data).toHaveProperty('data');
    expect(data.data).toHaveProperty('id');
    expect(data.data).toHaveProperty('title');
    expect(data.data).toHaveProperty('sourceUrl');
  });

  it('should return 400 for invalid ID', async () => {
    const response = await fetch('http://localhost:3000/api/videos/invalid');
    expect(response.status).toBe(400);
  });

  it('should return 404 for non-existent video', async () => {
    const response = await fetch('http://localhost:3000/api/videos/999999');
    expect(response.status).toBe(404);
  });
});
