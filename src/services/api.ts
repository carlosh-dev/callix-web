import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.CALLIX_API_URL ?? 'http://localhost:8080',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});
