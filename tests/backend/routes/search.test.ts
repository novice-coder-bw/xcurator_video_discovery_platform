/**
 * Unit tests for search API endpoint
 */
describe('GET /api/search', () => {
  it('should return search results for valid query', async () => {
    const response = await fetch('http://localhost:3000/api/search?q=test&page=1&limit=20');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data).toHaveProperty('data');
    expect(data).toHaveProperty('pagination');
    expect(Array.isArray(data.data)).toBe(true);
  });

  it('should return 400 when query is empty', async () => {
    const response = await fetch('http://localhost:3000/api/search?q=&page=1');
    expect(response.status).toBe(400);
  });

  it('should return 400 when query parameter is missing', async () => {
    const response = await fetch('http://localhost:3000/api/search?page=1');
    expect(response.status).toBe(400);
  });

  it('should respect pagination parameters', async () => {
    const response = await fetch('http://localhost:3000/api/search?q=test&page=2&limit=10');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.pagination.page).toBe(2);
    expect(data.pagination.limit).toBe(10);
  });

  it('should enforce maximum limit of 100', async () => {
    const response = await fetch('http://localhost:3000/api/search?q=test&page=1&limit=150');
    expect(response.status).toBe(400);
  });

  it('should handle special characters in query', async () => {
    const query = encodeURIComponent('test & special | chars');
    const response = await fetch(`http://localhost:3000/api/search?q=${query}&page=1`);
    expect(response.status).toBe(200);
  });
});
