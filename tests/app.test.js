const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');

// Мокаємо функцію raw, щоб не підключатися до реальної БД під час тестів
jest.mock('../src/db', () => ({
  raw: jest.fn(),
}));

describe('GET /health', () => {
  it('повинен повертати 200 OK, якщо БД підключена', async () => {
    db.raw.mockResolvedValueOnce(true);
    
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.text).toEqual('OK');
  });

  it('повинен повертати 503 Service Unavailable, якщо БД відключена', async () => {
    db.raw.mockRejectedValueOnce(new Error('Connection failed'));
    
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(503);
    expect(res.text).toEqual('Service Unavailable');
  });
});
